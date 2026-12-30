# Optional Dexie Cloud sync

**Status** — Future work. Dexie Cloud is the preferred candidate. Verify migration
feasibility and costs before committing to it.

## Why sync matters

Track Gainz stores workout history in the current browser's IndexedDB. Moving to a
different browser, phone or domain currently requires a manual export and import.
The move from an expired custom domain to Netlify made this problem concrete.

The goal is to log a workout offline on a phone, reconnect, then review the same
history on a laptop. The two current users should each have a private account and
see only their own data. Friends may join later, bringing usage to 10–20 people.

## Why Dexie Cloud

- Track Gainz already uses Dexie. Its cloud service offers authentication and
  offline synchronization, which could avoid maintaining a separate backend.
- The [pricing page](https://dexie.org/pricing) listed three permanent free sync
  seats when reviewed. That covers both current users. Evaluation users lose sync
  after 30 active days. The first paid tier was €3/month for 25 seats.
  Recheck pricing and storage limits before rollout.
- Optional sync lets friends keep using the app locally without registering or
  occupying a cloud seat. Keep manual backups available even with sync enabled.

## What to preserve

Keep all core features available offline without an account. Sync personal plans,
days, exercises, custom templates, set slots and saved results. Keep unfinished
drafts, expanded sets and scroll positions on each device. Avoid uploading the
built-in exercise catalog separately for every user.

## First investigation

Read the [app overview](AI_general_app_context.md) and [Dexie schema](src/db/dexie.ts).
Prototype with a copy of an export before touching live workout data.

1. Check how Dexie Cloud handles auto-incrementing numeric IDs created independently
   on different devices. If IDs must change, map every reference in a versioned
   migration and verify that copied exercises retain independent histories.
2. Decide how first sign-in associates local records with an account. Test a second
   device with overlapping history, repeated sign-in and switching accounts.
3. Test offline edits and deletions on two devices, then reconnect in both orders.
   Check for missing or duplicate sets and verify that neither user can see the
   other's records.
4. Review backup restoration before enabling sync. The existing import replaces
   local records. Decide how to prevent a restore from unintentionally deleting
   newer history on other devices.
