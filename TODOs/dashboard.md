# PlotDevice Writer: Home Dashboard TODO

Home screen = three stacked sections. No generative features; the wiki agent only queries the codex.

## 1. Recent stories (last three worked on)

- [x] Getting Started button for empty library
- [ ] Track "last worked on" timestamp per project
  - [x] Pick an icon for universes
  - [x] Pick an icon for series
  - [x] Pick an icon for projects
  - [x] Pick an icon for locations
  - [x] Pick an icon for characters
  - [x] Pick an icon for items
  - [x] Pick an icon for scenes
  - [x] Pick an icon for scene options
  - [x] Pick an icon for story points
  - [x] Pick an icon for condition groups
  - [x] Pick an icon for statuses
  - [x] Pick an icon for attribute definitions
  - [x] Pick an icon for panels
  - [x] Pick an icon for panel components
  - [x] Pick an icon for panel entries
  - [x] Pick an icon for weather
  - [ ] Pick an icon for seasons
  - [ ] Pick an icon for wind tiers
  - [ ] Pick an icon for season wind configs
- [ ] Render the three most recent as cover icons
- [ ] Default cover: generic book SVG
- [ ] Assign a random accent color from a curated palette that fits the crumpled-paper aesthetic
- [ ] Let the user customize the cover color
- [ ] Let the user upload their own cover image
- [ ] Optional: offer a few book silhouette styles, not just color
- [ ] Tap a cover to open that project

## 2. Top priority todos

Each todo shows why it surfaced (source + category), so the writer knows at a glance if it's something they care about.

### Auto-detected (rule-based, no AI)

- [ ] Orphaned nodes (nothing links to them)
- [ ] Dead-end nodes with no choices that aren't marked as endings
- [ ] Nodes over their visit limit with no fallback set
- [ ] Codex entries that are unfilled (character, location, etc.)
- [ ] Structural checks are always on (hard to suppress)
- [ ] Per-category sensitivity setting for codex checks: Off / Remind me / Required before publishing
- [ ] Categories to start: Characters, Locations, Factions, Items

### Manual tags

- [ ] Draft states (mutually exclusive): Bare bones, Needs expansion, Needs polish, Done
- [ ] Flags (stackable): Revisit, Continuity check, Pacing issue, Tone off, Placeholder
- [ ] Custom tags for anything personal or project-specific
- [ ] Tags work on nodes and on codex entries
- [ ] Color or icon overlay on the story map based on draft state
- [ ] Filter by tag within a story and across stories
- [ ] Home screen shows a preview only, with a "see all" link to a dedicated todos view

## 3. Unread messages

- [ ] **DECIDE:** general collaborator chat, or comments attached to specific nodes? (never settled)
- [ ] Unread indicator and count
- [ ] Tap to jump to the relevant node or thread
- [ ] Preview on home, full view elsewhere

## Related decisions (separate screens, for reference)

- **Library:** Universe > Series > Project, with Series optional and Universe optional (true standalones are just a book). Bookshelf UI: galaxy orbs for universes, books for projects, standalones on their own shelf. Toggle between written and chronological order, and grouped or ungrouped by series.
- **Codex:** document-first, `[[inline links]]` style. A pared-down quick-reference panel in the editor plus a full codex section. Name recognition checks project, then series, then universe, and asks the writer to confirm rather than auto-linking.
- **Component placement:** reusable components go in `components/ui/`, screen assembly in `components/screens/`, navigation in `app/`.

## Open questions

- [ ] Do edits to a universe-level codex entry from inside a project propagate up, or stay local?
- [ ] Is the galaxy orb procedurally generated per universe or user-customized?
- [ ] Does a one-book series count as a series from the moment it's declared?