import { supabase } from "./supabase"
import type { Universe, UniverseWithSeries } from "../types"

export type CreateUniverseInput = {
  name: string
  description?: string | null
}

export type UpdateUniverseInput = {
  name?: string
  description?: string | null
  archived_at?: string | null
}

export type UniverseRemovalAction = "delete" | "detach" | "reassign" | "archive"

export async function removeUniverseWithContents(
  id: string,
  action: UniverseRemovalAction,
  seriesIds: string[],
  projectIds: string[],
  crossLinkedProjectIds: string[],
  includeCrossLinkedProjects: boolean | null,
  targetId: string | null,
) {
  const { error } = await supabase.rpc("remove_universe_with_contents", {
    p_universe_id: id,
    p_action: action,
    p_series_ids: seriesIds,
    p_project_ids: projectIds,
    p_cross_linked_project_ids: crossLinkedProjectIds,
    p_include_cross_linked_projects: includeCrossLinkedProjects,
    p_target_id: targetId,
  })
  if (error) throw error
}

// ── Create ────────────────────────────────────────────────────────────────────

export async function createUniverse(input: CreateUniverseInput) {
  const { data, error } = await supabase.from("universes").insert(input).select().single()

  if (error) throw error
  return data as Universe
}

// ── Read ──────────────────────────────────────────────────────────────────────

export async function getUniverses() {
  const { data, error } = await supabase
    .from("universes")
    .select("*, series!series_universe_id_fkey(*, projects!projects_series_id_fkey(*)), projects!projects_universe_id_fkey(*)")
    .order("name", { ascending: true })

  if (error) throw error
  return data as UniverseWithSeries[]
}

export async function getUniverseById(id: string) {
  const { data, error } = await supabase
    .from("universes")
    .select("*, series!series_universe_id_fkey(*, projects!projects_series_id_fkey(*)), projects!projects_universe_id_fkey(*)")
    .eq("id", id)
    .maybeSingle()

  if (error) throw error
  return data as UniverseWithSeries | null
}

// ── Update ────────────────────────────────────────────────────────────────────

export async function updateUniverse(id: string, input: UpdateUniverseInput) {
  const { data, error } = await supabase.from("universes").update(input).eq("id", id).select().single()

  if (error) throw error
  return data as Universe
}

export async function updateManyUniverses(ids: string[], input: UpdateUniverseInput) {
  const { data, error } = await supabase.from("universes").update(input).in("id", ids).select()

  if (error) throw error
  return data as Universe[]
}

// ── Delete ────────────────────────────────────────────────────────────────────

export async function deleteUniverse(id: string) {
  const { error } = await supabase.from("universes").delete().eq("id", id)

  if (error) throw error
}

export async function deleteManyUniverses(ids: string[]) {
  const { error } = await supabase.from("universes").delete().in("id", ids)

  if (error) throw error
}
