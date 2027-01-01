# Track Gainz

Track Gainz is a local-first fitness tracker. People plan workouts, record sets at the gym and review progress over time. Core tracking works offline without an account. Workout data lives in the current browser's IndexedDB. Cloud sync is not implemented.

## Feature map

| Feature | Start here |
| --- | --- |
| Training plans and days | [TrainingPlansView](src/views/TrainingPlansView.vue) |
| Active workout | [TrainingPlanDetailView](src/views/TrainingPlanDetailView.vue) |
| Create, edit or copy exercises | [ManageExerciseFormView](src/views/ManageExerciseFormView.vue) |
| Exercise library and filters | [LibraryView](src/views/LibraryView.vue) |
| Offline exercise images | [Background download and cache](src/services/exerciseMedia.ts) and [Workbox routes](vite.config.ts) |
| Set logging and history | [Progress tracking components](src/components/domain/progressTrack/) |
| Database and migrations | [Dexie schema](src/db/dexie.ts) |
| Backup and restore | [DataExportService](src/services/DataExportService.ts) and [DataImportService](src/services/DataImportService.ts) |
| Themes and colors | [Theme guide](src/assets/themes/README.md) |
| User preferences | [Settings store](src/stores/settingsStore.ts) |

## How people use it

- **Training plans** organize workouts into named days. Users can drag to reorder plans, days, exercises and sets.
- **Library** separates reusable exercise templates from personal workouts. Users can search by name, filter by muscles, body parts or equipment, and create custom templates.
- **New Exercise** opens the library picker. Cancelling before selection returns to the previous page. **Edit Exercise** opens the form directly. Cancelling **Replace** preserves the draft.
- **Exercise forms** use child routes to keep the workout or library mounted. Back restores scroll and preserves the workout day or library filters and page. Saving refreshes the saved exercise and updates linked custom template names in memory.
- **During a workout**, users choose a day, expand an exercise and log weight, reps and optional notes. The app remembers display and scroll state so they can resume. Unsaved set inputs live in a Pinia store backed by localStorage for 24 hours after the last edit. Saving, reverting, deleting the set or restoring a backup clears the corresponding drafts. There is no separate workout session record.
- **History** shows past results for each set in a table or chart. Users can correct or delete individual entries.
- **Profile** includes theme and unit preferences, data export and backup restoration.

Production builds index `public/media/*.webp` by content hash. After mount and worker activation, the app downloads missing or changed images to a dedicated Cache Storage cache. Add a matching `<uid>.webp` for each new seed exercise. Keep published files even after removing a template because backups reference their paths. Updating the image index does not insert templates into existing databases.

## The distinctions that matter

A training plan contains days. Each day can hold many exercises. An exercise belongs to at most one day and can remain unassigned in the library.

**Template vs exercise.** Each exercise has its own sets and links to a reusable template via `exerciseTemplateUid`. Editing a built-in creates a custom copy with a new UUID. Custom edits, including renames, keep the UID and affect all linked exercises. Either type can be deleted only when unreferenced. Numeric template IDs are local to IndexedDB and template routes.

**Set vs result.** A `ProgressTrack` is a reusable set slot such as Warm-up or Set 1. Each time the user logs that set, the app adds a dated `ProgressData` entry. Logging next week's result must preserve this week's result.

**Copy vs shared history.** A deep copy starts with the original tracks and their full history. Subsequent changes are independent. Linked copies with shared progress are unfinished.

## How the app fits together

Vue Router selects the view. Views and domain components use composables and services for actions. Services generally use Dexie repositories to read and write IndexedDB. Pinia manages shared UI state and preferences.

The [database definition](src/db/dexie.ts) owns schema versions and upgrades. Initial population seeds the exercise catalog and reference data. Repositories assemble related records for the UI, so a loaded object can contain more than one table's data.

## Data handling pitfalls

- Routine track queries can return only the latest result. Use full history for charts and deep copies.
- Removing a plan or day can preserve exercises or cascade into their history. Check the intended deletion mode.
- The new domain starts with `TrackGainzLocal` v1. Export on the old domain before switching. Backup v3 includes every custom template and each referenced built-in without numeric template IDs. Restore replaces personal data in one transaction, keeps local built-ins and adds missing ones from the backup.
- For v1/v2 backups, `legacyBackup.ts` converts image fields and numeric links using the frozen old catalog order in `legacyTemplateUids.json`. Never regenerate that list from a changed catalog. Remove the converter, mapping and old version support once both users have verified their restores and saved v3 backups.

See [AGENTS.md](AGENTS.md) for development rules and commands.
