# TODO LIST

## DB TODOS

### DB SETUP

- [x] create series table
- [x] create projects table
- [x] create locations table
- [x] create characters table
- [x] create items table
- [x] create character relations table
- [x] create attribute definitions table
- [x] create entity attributes table
- [x] create statues table
- [x] create scenes table
- [x] create scene options table
- [x] create story points table
- [x] create condition groups table
- [x] create conditions table
- [x] create notes table
- [x] create note_links table
- [x] create scene characters junction table
- [x] create scene items junction table
- [x] create scene story points junction table
- [x] create character items junction table
- [x] create location characters junction table
- [x] create location items junction table
- [x] create wind_tiers table
- [x] create season_wind_configs table
- [x] create seasons table
- [x] create weather table
- [x] create panels table
- [x] create panel_components table
- [x] create panel_entries table
- [x] create images table
- [x] create image_links table

### DB PLANNING

- [x] pin down schema for images table
- [x] pin down schema for weather table
- [x] pin down schema for panels table

### API DOCS

- [x] add API call info to universes.md
- [ ] add API call info to series.md
- [ ] add API call info to projects.md
- [ ] add API call info to locations.md
- [ ] add API call info to characters.md
- [ ] add API call info to character_relations.md
- [ ] add API call info to items.md
- [ ] add API call info to attribute_definitions.md
- [ ] add API call info to entity_attributes.md
- [ ] add API call info to statuses.md
- [ ] add API call info to scenes.md
- [ ] add API call info to scene_options.md
- [ ] add API call info to story_points.md
- [ ] add API call info to condition_groups.md
- [ ] add API call info to conditions.md
- [ ] add API call info to notes.md
- [ ] add API call info to note_links.md
- [ ] add API call info to junctions.md
- [ ] add API call info to wind_tiers.md
- [ ] add API call info to season_wind_configs.md
- [ ] add API call info to seasons.md
- [ ] add API call info to weather.md
- [ ] add API call info to panels.md
- [ ] add API call info to panel_components.md
- [ ] add API call info to panel_entries.md
- [ ] add API call info to images.md
- [ ] add API call info to image_links.md

## TOOLS TODOS

- [ ] port weather generation script from the-grandma-project/tools into this app as a helper tool

## APP FEATURE TODOS

- [x] build settings menu
- [ ] Dashboard page
  - [ ] add dashboard entry points for creating or opening universes, series, and projects
  - [ ] add a "pick up where you left off" widget for recently touched projects or library items
  - [ ] make "pick up where you left off" open the selected project or library item
  - [ ] add dashboard summary stats for universes, series, projects, and recent writing activity
  - [ ] add dashboard widget visibility customization
  - [ ] persist dashboard widget visibility preferences
  - [ ] add dashboard loading, error, and empty states
  - [x] add a getting started point for brand new users
- [ ] Getting Started page
- [ ] create a modal for changing the theme (triggered from the nav menu's "Change Theme" item)
- [ ] add options to settings menu for:
  - [ ] clear cache data and resync from DB
    - should have a confirmation modal to make sure you want to do this with a list of what data will be lost that has not been synced to the DB (sqllite data will have to have an extra column for synced_to_db timestamp to make this work and we're going to need something on supabase to track the last sync timestamp and what device it was from to handle multi-device scenarios)
  - [ ] sync with cloud storage on supabase
- [ ] universe builder and list views
- [ ] series builder and list views
- [ ] project builder and list views
- [ ] location builder and list views
- [ ] character builder and list views
- [ ] item builder and list views
- [ ] character relation builder and list views
- [ ] attribute definition builder and list views
- [ ] entity attribute builder and list views
- [ ] status builder and list views
- [ ] scene builder and list views
- [ ] scene option builder and list views
- [ ] story point builder and list views
- [ ] condition group builder and list views
- [ ] condition builder and list views
- [ ] note builder and list views
- [ ] panel builder and list views
- [ ] image upload and management interface
- [ ] weather generation interface
- [ ] design help page system for rendering .md docs in app
- [ ] build help page navigator/browser in app
- [ ] link help pages to relevant screens in app
- [ ] build image upload and management system in app
- [ ] theme controls (preset and custom)
- [ ] resize tile background images in assets/backgrounds/ — currently 5–10MB each, need to be downsized to ~300–600px square for tiling to work; install react-native-svg first and rewrite PageBackground to use SVG Pattern for tiled themes
