-- Apply in the Supabase SQL editor. Each call runs as one transaction and uses
-- the caller's permissions and row-level security policies.
begin;

drop function if exists public.remove_universe_with_contents(uuid, text, uuid[], uuid[], uuid);

create or replace function public.remove_universe_with_contents(
  p_universe_id uuid,
  p_action text,
  p_series_ids uuid[],
  p_project_ids uuid[],
  p_cross_linked_project_ids uuid[],
  p_include_cross_linked_projects boolean,
  p_target_id uuid default null
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_universe record;
  v_source_found boolean := false;
  v_target_available boolean := false;
  v_series_ids uuid[];
  v_project_ids uuid[];
  v_cross_linked_project_ids uuid[];
  v_affected_project_ids uuid[];
  v_expected_series_ids uuid[];
  v_expected_project_ids uuid[];
  v_expected_cross_linked_project_ids uuid[];
  v_archived_at timestamptz := now();
  v_affected bigint;
  v_expected bigint;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;
  if p_action is null or p_action not in ('delete', 'detach', 'reassign', 'archive') then
    raise exception 'Invalid universe action';
  end if;
  if p_series_ids is null or p_project_ids is null or p_cross_linked_project_ids is null then
    raise exception 'The universe contents must be reviewed before continuing';
  end if;

  for v_universe in
    select id, archived_at
      from public.universes
      where id = p_universe_id or (p_action = 'reassign' and id = p_target_id)
      order by id
      for update
  loop
    if v_universe.id = p_universe_id then
      v_source_found := true;
    end if;
    if v_universe.id = p_target_id and v_universe.archived_at is null then
      v_target_available := true;
    end if;
  end loop;

  if not v_source_found then
    raise exception 'Universe not found or not accessible';
  end if;

  if p_action = 'reassign' then
    if p_target_id is null or p_target_id = p_universe_id then
      raise exception 'Choose a different destination universe';
    end if;
    if not v_target_available then
      raise exception 'Destination universe not found or not accessible';
    end if;
  elsif p_target_id is not null then
    raise exception 'A destination is only valid for reassignment';
  end if;

  perform 1 from public.series where universe_id = p_universe_id for update;
  select coalesce(array_agg(id order by id), '{}'::uuid[]) into v_series_ids
    from public.series where universe_id = p_universe_id;

  perform 1 from public.projects
    where universe_id = p_universe_id or series_id = any(v_series_ids) for update;
  select coalesce(array_agg(id order by id), '{}'::uuid[]) into v_project_ids
    from public.projects
    where universe_id = p_universe_id or series_id = any(v_series_ids);
  select coalesce(array_agg(id order by id), '{}'::uuid[]) into v_cross_linked_project_ids
    from public.projects
    where series_id = any(v_series_ids)
      and universe_id is not null
      and universe_id <> p_universe_id;

  select coalesce(array_agg(id order by id), '{}'::uuid[]) into v_expected_series_ids
    from unnest(p_series_ids) as id;
  select coalesce(array_agg(id order by id), '{}'::uuid[]) into v_expected_project_ids
    from unnest(p_project_ids) as id;
  select coalesce(array_agg(id order by id), '{}'::uuid[]) into v_expected_cross_linked_project_ids
    from unnest(p_cross_linked_project_ids) as id;
  if v_series_ids <> v_expected_series_ids or v_project_ids <> v_expected_project_ids
     or v_cross_linked_project_ids <> v_expected_cross_linked_project_ids then
    raise exception 'Universe contents changed. Cancel and review them again before continuing';
  end if;

  if p_action in ('delete', 'archive') and cardinality(v_cross_linked_project_ids) > 0
     and p_include_cross_linked_projects is null then
    raise exception 'Choose what to do with projects linked to another universe';
  end if;

  if p_action in ('delete', 'archive') and p_include_cross_linked_projects is false then
    select coalesce(array_agg(id order by id), '{}'::uuid[]) into v_affected_project_ids
      from unnest(v_project_ids) as id
      where not (id = any(v_cross_linked_project_ids));
  else
    v_affected_project_ids := v_project_ids;
  end if;

  if p_action = 'archive' then
    update public.projects set archived_at = v_archived_at where id = any(v_affected_project_ids);
    get diagnostics v_affected = row_count;
    if v_affected <> cardinality(v_affected_project_ids) then
      raise exception 'Could not archive all projects';
    end if;
    update public.series set archived_at = v_archived_at where id = any(v_series_ids);
    get diagnostics v_affected = row_count;
    if v_affected <> cardinality(v_series_ids) then
      raise exception 'Could not archive all series';
    end if;
    update public.universes set archived_at = v_archived_at where id = p_universe_id;
    get diagnostics v_affected = row_count;
    if v_affected <> 1 then
      raise exception 'Could not archive universe';
    end if;
    return;
  end if;

  if p_action = 'delete' then
    if p_include_cross_linked_projects is false then
      update public.projects set series_id = null where id = any(v_cross_linked_project_ids);
      get diagnostics v_affected = row_count;
      if v_affected <> cardinality(v_cross_linked_project_ids) then
        raise exception 'Could not detach all preserved projects';
      end if;
    end if;
    delete from public.story_relationships
      where source_series_id = any(v_series_ids)
         or related_series_id = any(v_series_ids)
         or source_project_id = any(v_affected_project_ids)
         or related_project_id = any(v_affected_project_ids);
    delete from public.projects where id = any(v_affected_project_ids);
    get diagnostics v_affected = row_count;
    if v_affected <> cardinality(v_affected_project_ids) then
      raise exception 'Could not delete all projects';
    end if;
    delete from public.series where id = any(v_series_ids);
    get diagnostics v_affected = row_count;
    if v_affected <> cardinality(v_series_ids) then
      raise exception 'Could not delete all series';
    end if;
  else
    if p_action = 'reassign' then
      select count(*) into v_expected from public.projects where universe_id = p_universe_id;
      update public.projects set universe_id = p_target_id where universe_id = p_universe_id;
    else
      select count(*) into v_expected from public.projects where universe_id = p_universe_id;
      update public.projects set universe_id = null where universe_id = p_universe_id;
    end if;
    get diagnostics v_affected = row_count;
    if v_affected <> v_expected then
      raise exception 'Could not update all projects';
    end if;
    update public.series
      set universe_id = case when p_action = 'reassign' then p_target_id else null end
      where id = any(v_series_ids);
    get diagnostics v_affected = row_count;
    if v_affected <> cardinality(v_series_ids) then
      raise exception 'Could not update all series';
    end if;
  end if;

  delete from public.universes where id = p_universe_id;
  get diagnostics v_affected = row_count;
  if v_affected <> 1 then
    raise exception 'Could not delete universe';
  end if;
end;
$$;

revoke all on function public.remove_universe_with_contents(uuid, text, uuid[], uuid[], uuid[], boolean, uuid) from public, anon;
grant execute on function public.remove_universe_with_contents(uuid, text, uuid[], uuid[], uuid[], boolean, uuid) to authenticated;

commit;
