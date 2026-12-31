# Retire the v1 and v2 backup importer

**Wait for the owner to confirm that both users have migrated.** Each person must have
restored their data on the new domain, checked workout history, custom templates and
images, and saved a fresh v3 backup outside the app. A successful test import alone
doesn't establish that either person has switched. After removal, old exports will
no longer restore directly.

## Remove the temporary compatibility code

1. In [DataImportService.ts](src/services/DataImportService.ts), remove the
   `ILegacyBackup` import and both union types. Have `validate()` return `ExportPayload`
   and `import()` accept `ExportPayload`.
2. Reject unsupported files in `validate()` before any database writes. With v3 as
   the only supported format, use `p.version !== EXPORT_FORMAT_VERSION`. Preserve
   any newer formats added since this guide was written. Check the backup's
   `version` field, not the database's `schemaVersion`.
3. Remove the dynamic import and `convertLegacyBackup()` branch. Destructure
   `payload.data` directly. Keep array, UID and reference validation, the single
   restore transaction and rollback behavior.
4. Delete `src/services/legacyBackup.ts` and `src/db/data/legacyTemplateUids.json`.
   These handle old numeric links, custom UUID assignment and GIF field conversion.
   Keep the live catalog, seeder, published WebP files and normal UUID generation.
5. Remove the migration instructions from [the app overview](AI_general_app_context.md).
   Retain the current backup and restore rules. No IndexedDB migration, database
   reset or backup version bump is needed for this cleanup.

## Update the tests

- In [templateUid.test.ts](test/database/templateUid.test.ts), replace `oldBackup()`
  and the v1/v2 conversion cases with a current-format round trip. Keep coverage
  for shared template UIDs, regenerated local IDs, historical sets, uploaded
  images, unused custom templates and referenced built-ins. Preserve the test
  for restoring a built-in absent from the catalog and keeping a newer local copy.
- Replace `oldBackup(99)` with a valid current export whose `version` is overridden.
  Test rejection of versions 1, 2 and 99 without changing existing data. Keep
  duplicate UID and broken-reference rollback tests.
- In [WorkoutDraft.test.ts](test/components/WorkoutDraft.test.ts), change the
  successful restore fixture from `version: 1` to `version: EXPORT_FORMAT_VERSION`.
  Verify that failed imports still leave drafts intact.

## Verify before closing

```sh
rg 'legacyBackup|legacyTemplateUids|ILegacyBackup|convertLegacyBackup|oldBackup' src test
npx vitest run test/database/templateUid.test.ts test/components/WorkoutDraft.test.ts test/database/exerciseSeed.test.ts
npm run lint
npm run type-check
npm run build-only
```

The search should return no matches. Review lint fixes and report any existing
failures separately. In a disposable browser profile, restore a current backup,
export again and compare the data by UID. Confirm a v1 or v2 file is rejected
without changing the restored data. Never overwrite a user's live database for testing.

Delete this guide in the cleanup change once verification is complete.
