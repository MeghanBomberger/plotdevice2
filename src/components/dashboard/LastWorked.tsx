import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { supabase } from "../../api/supabase"
import type { Project, Series, Universe } from "../../types"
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
import conditionGroupIcon from "../../assets/018-cauldron.svg"
import statusIcon from "../../assets/019-spell.svg"
import weatherIcon from "../../assets/night.png"
import panelEntryIcon from "../../assets/unicorn.png"
import SectionHeader from "../SectionHeader"
import "./LastWorked.css"

type LastWorkedProps = {
  universes: Universe[]
  series: Series[]
  projects: Project[]
}

type LastWorkedItem = {
  id: string
  kind: string
  name: string
  updatedAt: string
  icon?: string
}

const tables = [
  "locations",
  "characters",
  "items",
  "scenes",
  "scene_options",
  "story_points",
  "condition_groups",
  "statuses",
  "attribute_definitions",
  "panels",
  "panel_components",
  "panel_entries",
  "weather",
  "seasons",
  "wind_tiers",
  "season_wind_configs",
] as const

const kinds: Record<(typeof tables)[number], string> = {
  locations: "location",
  characters: "character",
  items: "item",
  scenes: "scene",
  scene_options: "scene_option",
  story_points: "story_point",
  condition_groups: "condition_group",
  statuses: "status",
  attribute_definitions: "attribute_definition",
  panels: "panel",
  panel_components: "panel_component",
  panel_entries: "panel_entry",
  weather: "weather",
  seasons: "season",
  wind_tiers: "wind_tier",
  season_wind_configs: "season_wind_config",
}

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
  condition_group: conditionGroupIcon,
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

export default function LastWorked({ universes, series, projects }: LastWorkedProps) {
  const [extraItems, setExtraItems] = useState<LastWorkedItem[]>([])

  useEffect(() => {
    void Promise.allSettled(
      tables.map(async table => {
        const { data, error } = await supabase.from(table).select("*")
        if (error) throw error
        return (data ?? []).map(row => {
          const kind = kinds[table]
          const updatedAt = typeof row.updated_at === "string" ? row.updated_at : ""
          return {
            id: `${kind}-${String(row.id)}`,
            kind,
            name: displayName(kind, row),
            updatedAt,
            icon: icons[kind],
          }
        })
      }),
    )
      .then(results => {
        setExtraItems(
          results.flatMap(result => (result.status === "fulfilled" ? result.value : [])),
        )
      })
  }, [])

  const baseItems: LastWorkedItem[] = [
    ...universes.map(item => ({
      id: `universe-${item.id}`,
      kind: "universe",
      name: item.name,
      updatedAt: item.updated_at,
      icon: universeIcon,
    })),
    ...series.map(item => ({
      id: `series-${item.id}`,
      kind: "series",
      name: item.name,
      updatedAt: item.updated_at,
      icon: seriesIcon,
    })),
    ...projects.map(item => ({
      id: `project-${item.id}`,
      kind: "project",
      name: item.name,
      updatedAt: item.updated_at,
      icon: projectIcon,
    })),
  ]

  const recentItems = [...baseItems, ...extraItems]
    .filter(item => item.updatedAt)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 3)

  if (recentItems.length === 0) return null

  return (
    <section className="last-worked" aria-labelledby="last-worked-heading">
      <SectionHeader id="last-worked-heading" title="Last worked" />
      <div className="last-worked-list">
        {recentItems.map(item => {
          const content = (
            <>
              {item.icon ? (
                <img className="last-worked-cover" src={item.icon} alt={item.kind === "universe" ? "A star-filled purple sky with planets." : ""} />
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
            <Link className="last-worked-item" to={`/writer/universe/${item.id.slice("universe-".length)}`} key={item.id}>
              {content}
            </Link>
          ) : (
            <button className="last-worked-item" type="button" key={item.id}>{content}</button>
          )
        })}
      </div>
    </section>
  )
}
