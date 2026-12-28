import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { supabase } from "../../api/supabase"
import universeIcon from "../../assets/018-universe.svg"
import seriesIcon from "../../assets/series-book.png"
import projectIcon from "../../assets/knowledge.png"
import locationIcon from "../../assets/michigan.png"
import panelIcon from "../../assets/004-arcade.svg"
import panelComponentIcon from "../../assets/001-joystick.svg"
import attributeDefinitionIcon from "../../assets/001-spell.svg"
import characterIcon from "../../assets/003-woman.svg"
import sceneIcon from "../../assets/005-mobile-phone.svg"
import sceneOptionIcon from "../../assets/007-witchcraft.svg"
import storyPointIcon from "../../assets/013-fortune-telling.svg"
import itemIcon from "../../assets/014-witchcraft.svg"
import statusIcon from "../../assets/019-spell.svg"
import weatherIcon from "../../assets/night.png"
import panelEntryIcon from "../../assets/unicorn.png"
import SectionHeader from "../SectionHeader"
import "./LastWorked.css"

type LastWorkedItem = {
  id: string
  kind: string
  name: string
  updatedAt: string
  updatedAtMs: number
  icon?: string
}

const sources = [
  { table: "universes", kind: "universe", columns: "id,name,updated_at", archived: true },
  { table: "series", kind: "series", columns: "id,name,updated_at", archived: true },
  { table: "projects", kind: "project", columns: "id,name,updated_at", archived: true },
  { table: "locations", kind: "location", columns: "id,name,updated_at", owner: "project" },
  { table: "characters", kind: "character", columns: "id,name,updated_at", owner: "project" },
  { table: "items", kind: "item", columns: "id,name,updated_at", owner: "project" },
  { table: "scenes", kind: "scene", columns: "id,name,updated_at", owner: "project" },
  { table: "scene_options", kind: "scene_option", columns: "id,label,updated_at", owner: "scene" },
  { table: "story_points", kind: "story_point", columns: "id,name,updated_at", owner: "project" },
  { table: "statuses", kind: "status", columns: "id,name,updated_at", owner: "project" },
  { table: "attribute_definitions", kind: "attribute_definition", columns: "id,name,updated_at", owner: "project" },
  { table: "panels", kind: "panel", columns: "id,name,updated_at", owner: "project" },
  { table: "panel_components", kind: "panel_component", columns: "id,label,key,type,updated_at", owner: "panel" },
  { table: "panel_entries", kind: "panel_entry", columns: "id,updated_at", owner: "panel" },
  { table: "weather", kind: "weather", columns: "id,date,updated_at", owner: "project" },
  { table: "seasons", kind: "season", columns: "id,name,updated_at", owner: "project" },
  { table: "wind_tiers", kind: "wind_tier", columns: "id,label,updated_at", owner: "project" },
  { table: "season_wind_configs", kind: "season_wind_config", columns: "id,updated_at", owner: "season" },
] as const

const ownership = {
  project: { select: "projects!project_id!inner()", archiveColumn: "projects.archived_at" },
  scene: { select: "scenes!scene_id!inner(projects!project_id!inner())", archiveColumn: "scenes.projects.archived_at" },
  panel: { select: "panels!panel_id!inner(projects!project_id!inner())", archiveColumn: "panels.projects.archived_at" },
  season: { select: "seasons!season_id!inner(projects!project_id!inner())", archiveColumn: "seasons.projects.archived_at" },
} as const

const icons: Record<string, string> = {
  universe: universeIcon,
  series: seriesIcon,
  project: projectIcon,
  location: locationIcon,
  panel: panelIcon,
  panel_component: panelComponentIcon,
  attribute_definition: attributeDefinitionIcon,
  character: characterIcon,
  scene: sceneIcon,
  scene_option: sceneOptionIcon,
  story_point: storyPointIcon,
  item: itemIcon,
  status: statusIcon,
  weather: weatherIcon,
  panel_entry: panelEntryIcon,
}

function displayName(kind: string, row: Record<string, unknown>) {
  const value = row.name ?? row.label ?? row.title ?? row.alt_text ?? row.key
  if (typeof value === "string" && value.trim()) return value
  if (kind === "panel_component" && typeof row.type === "string") return row.type
  if (kind === "panel_entry") return "Panel entry"
  if (kind === "weather" && typeof row.date === "string") return row.date
  return kind.replaceAll("_", " ")
}

export default function LastWorked() {
  const [items, setItems] = useState<LastWorkedItem[]>([])
  const [failedSources, setFailedSources] = useState<string[]>([])

  useEffect(() => {
    let active = true
    void Promise.allSettled(
      sources.map(async source => {
        const owner = "owner" in source ? ownership[source.owner] : null
        let query = supabase.from(source.table).select(
          owner ? `${source.columns},${owner.select}` : source.columns,
        )
        if ("archived" in source && source.archived) {
          query = query.is("archived_at", null)
        } else if (owner) {
          query = query.is(owner.archiveColumn, null)
        }
        const { data, error } = await query
          .order("updated_at", { ascending: false, nullsFirst: false })
          .order("id", { ascending: true })
          .limit(3)
          .overrideTypes<Record<string, unknown>[], { merge: false }>()
        if (error) throw error
        return (data ?? []).map(row => {
          const kind = source.kind
          if ((typeof row.id !== "string" && typeof row.id !== "number") ||
              typeof row.updated_at !== "string" || !row.updated_at) {
            throw new Error(`Invalid recent item from ${source.table}`)
          }
          const updatedAtMs = Date.parse(row.updated_at)
          if (!Number.isFinite(updatedAtMs)) {
            throw new Error(`Invalid recent item timestamp from ${source.table}`)
          }
          return {
            id: `${kind}-${String(row.id)}`,
            kind,
            name: displayName(kind, row),
            updatedAt: row.updated_at,
            updatedAtMs,
            icon: icons[kind],
          }
        })
      }),
    )
      .then(results => {
        if (!active) return
        setItems(
          results.flatMap(result => (result.status === "fulfilled" ? result.value : [])),
        )
        setFailedSources(results.flatMap((result, index) =>
          result.status === "rejected" ? [sources[index].table.replaceAll("_", " ")] : [],
        ))
      })
    return () => { active = false }
  }, [])

  const recentItems = [...items]
    .sort((a, b) => b.updatedAtMs - a.updatedAtMs)
    .slice(0, 3)

  if (recentItems.length === 0 && failedSources.length === 0) return null

  return (
    <section className="last-worked" aria-labelledby="last-worked-heading">
      <SectionHeader id="last-worked-heading" title="Last worked" />
      {failedSources.length > 0 && (
        <p className="last-worked-error" role="alert">
          Could not load recent items from: {failedSources.join(", ")}.
        </p>
      )}
      <div className="last-worked-list">
        {recentItems.map(item => {
          const content = (
            <>
              {item.icon ? (
                <img className="last-worked-cover artwork-icon" data-artwork={item.kind} src={item.icon} alt={item.kind === "universe" ? "A star-filled purple sky with planets." : ""} />
              ) : (
                <span className="last-worked-cover last-worked-cover--missing" aria-hidden="true" />
              )}
              <div className="last-worked-details">
                <h3 className="last-worked-name">{item.name}</h3>
                <time className="last-worked-date" dateTime={item.updatedAt}>
                  {new Date(item.updatedAt).toLocaleDateString()}
                </time>
              </div>
            </>
          )
          return item.kind === "universe" ? (
            <Link className="last-worked-item" to={`/writer/universe/${item.id.slice("universe-".length)}`} state={{ returnTo: "/" }} key={item.id}>
              {content}
            </Link>
          ) : (
            <div className="last-worked-item" key={item.id}>{content}</div>
          )
        })}
      </div>
    </section>
  )
}
