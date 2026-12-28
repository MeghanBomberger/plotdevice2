# PlotDevice Writer

A desktop and mobile-responsive web authoring tool for writing Choose Your Own Adventure style stories for games. Built with React and Vite.

PlotDevice Writer is the **writing side only** — it helps authors plan, organize, and manage their CYOA narratives. It is not a game engine and does not run or play stories.

---

## Features

### Projects & Series

Organize stories into series and individual projects, each with their own settings (e.g. temperature and wind units for weather).

### World Building

- **Characters** — people, creatures, and entities with custom attributes and relationships
- **Locations** — places in the story world, linked to characters and items
- **Items** — objects in the world, assignable to characters and locations
- **Character Relations** — named relationships between characters

### Attributes & Statuses

Define custom attribute types per project and assign values to any character, location, or item. Track named statuses with values across a project.

### Story Structure

- **Scenes** — discrete story moments tied to a location
- **Scene Options** — choices available to the reader within a scene
- **Story Points** — named narrative milestones
- **Condition Groups & Conditions** — logical branching rules (AND/OR/NAND/NOR) for controlling story flow

### Notes

Freeform author notes that can be linked to any entity in the project.

### Weather System

Procedurally structured weather for story worlds:

- **Seasons** — named periods with temperature and precipitation ranges
- **Wind Tiers** — project-scoped wind speed bands
- **Season Wind Configs** — wind tier pools per season and direction
- **Weather Records** — per-day, per-location weather entries

### Panels

Custom author-reference screens built from a grid of components, with data entries stored against each panel. Useful for in-world documents, reference sheets, or custom dashboards.

---

## Tech Stack

| Layer | Tech |
| --- | --- |
| Framework | React + Vite |
| Language | TypeScript |
| Backend | Supabase |

---

## Project Structure

```text
src/
  api/        # Supabase client and API layer
  components/ # Shared UI components
  context/    # React context providers
  pages/      # Routed application pages
  assets/     # Images and icons
  types/      # TypeScript types and interfaces
supabase/
  migrations/ # Supabase SQL migrations
```

### Themed Buttons

Use `ThemeButton` from `src/components/theme/ThemeButton` for pill-shaped
actions. Its `primary`, `secondary` (default), and `danger` variants share a
pressed-shadow effect. Use `onAction` for an action, `type="submit"` for a form,
or `to` for a navigation link. The action follows the 200ms pressed state;
modified clicks retain normal browser link behavior.

---

## Getting Started

### Prerequisites

- Node.js
- A Supabase project

### Setup

1. Clone the repo

   ```bash
   git clone git@github.com:MeghanBomberger/plotdevice2.git
   cd plotdevice2
   ```

2. Install dependencies

   ```bash
   npm install
   ```

3. Create `.env.local` in the project root with your Supabase credentials:

   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
   ```

4. After setting up the database schema, apply [`supabase/sql/remove_universe_with_contents.sql`](supabase/sql/remove_universe_with_contents.sql) in the Supabase SQL editor. Universe Writer needs this function to delete, detach, reassign, or archive a universe.

5. Start the development server

   ```bash
   npm run dev
   ```
