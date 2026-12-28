# universes

A shared fictional world that can contain multiple series.

## Schema

| Column | Type | Nullable | Notes |
|---|---|---|---|
| id | uuid | NO | Primary key |
| name | text | NO | |
| description | text | YES | |
| created_at | timestamptz | NO | |
| updated_at | timestamptz | NO | |

## API

| Function | Description |
|---|---|
| `createUniverse(input)` | Insert a new universe. Returns the created row. |
| `getUniverses()` | Fetch all universes with their series, ordered by name ascending. |
| `getUniverseById(id)` | Fetch a universe with its series by id, or return `null` if it is not found or accessible. |
| `updateUniverse(id, input)` | Update a single universe by id. Returns the updated row. |
| `updateManyUniverses(ids, input)` | Apply the same update to multiple universes by id array. Returns updated rows. |
| `deleteUniverse(id)` | Delete a single universe by id. |
| `deleteManyUniverses(ids)` | Delete multiple universes by id array. |
| `removeUniverseWithContents(id, action, seriesIds, projectIds, crossLinkedProjectIds, includeCrossLinkedProjects, targetId)` | Call the transactional removal function after reviewing the universe's contents. |

### Universe writer

The writer creates universes at `/writer/universe` and edits them at
`/writer/universe/:id`. Its delete dialog can delete the universe and contents,
detach them, reassign them to another universe, or archive them together.
It checks the reviewed series, project, and cross-linked project IDs again
before making changes. Cross-linked projects are projects in a series belonging
to this universe that are also directly linked to a different universe.
Reassignment changes only direct links to the universe being removed; projects
without a direct universe link and projects directly linked elsewhere retain
those links. When deleting or archiving, the author chooses whether to include
cross-linked projects. Preserving them during deletion detaches them from the
deleted series; preserving them during archiving leaves their series links intact.

After removal, the writer returns to the dashboard or library. Links from the
library should pass router state `{ returnTo: "/library" }`. Direct links default
to the dashboard; newly created universes return to the writing desk.

The transactional function is supplied in
[`supabase/sql/remove_universe_with_contents.sql`](../../../supabase/sql/remove_universe_with_contents.sql).
Apply it in the Supabase SQL editor before using the delete dialog. It uses
the caller's permissions and requires the `archived_at` fields used by the app
on universes, series, and projects. If a database constraint prevents an
operation, the entire transaction rolls back.
Reassignment locks the source and destination universes in ID order to prevent
deadlocks between opposite-direction reassignments.
Reapply the script after updating the app: it replaces the previous function
signature and must be applied before the updated dialog can perform removals.

### Input types

**CreateUniverseInput**

| Field | Type | Required |
|---|---|---|
| name | string | YES |
| description | string \| null | NO |

**UpdateUniverseInput**

| Field | Type | Required |
|---|---|---|
| name | string | NO |
| description | string \| null | NO |
