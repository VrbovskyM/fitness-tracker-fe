---
name: Add a "What's New" Announcement
description: Learn how to create a new "What's New" announcement that surfaces to users after an
---

# Skill: Add a What's New Announcement

This skill covers every step required to add a new "What's New" entry that surfaces automatically to users after the next app update.

## Overview

Announcements are displayed in two places:

1. **WhatsNewModal** (`src/components/domain/announcements/WhatsNewModal.vue`) — auto-opens on app load when the user has unseen announcements
2. **ProfileView** (`src/views/ProfileView.vue`) — collapsible list showing all announcements with a "New" badge on unseen ones

Each announcement lives in its own folder under `src/whatsNew/`, exports a typed `Announcement` object, and stores its rendered HTML content in a sibling `.html` file imported via `?raw`.

Announcements are discovered automatically by `src/config/announcements/index.ts` using `import.meta.glob`, sorted newest-first by `date`.

**Files to create (checklist):**

- [ ] Create folder `src/whatsNew/<slug>/`
- [ ] Create `src/whatsNew/<slug>/content.html`
- [ ] Create `src/whatsNew/<slug>/index.ts`

No other files need to be edited — the glob loader picks up the new entry automatically.

---

## Step 1 — Choose a slug

The slug becomes the `id` field of the announcement and the folder name. It must be:

- Lowercase kebab-case
- Unique across all existing entries in `src/whatsNew/`
- Descriptive of the feature/release (e.g. `custom-exercises`, `dark-themes`, `progress-charts`)

---

## Step 2 — Create the folder

```
src/whatsNew/<slug>/
├── content.html
└── index.ts
```

---

## Step 3 — Write `content.html`

The HTML is injected as `v-html` inside the modal and in `ProfileView`. It is styled by scoped `:deep()` CSS already present in both components.

**Supported elements and how they render:**

| Element | Rendered as                                                           |
| ------- | --------------------------------------------------------------------- |
| `<h1>`  | Large section heading (font-weight 600, 1.125rem)                     |
| `<h2>`  | Sub-section heading (font-weight 600, 1rem)                           |
| `<p>`   | Body paragraph (0.875rem, 1.6 line-height, 0.5–0.75rem bottom margin) |
| `<ul>`  | Bulleted list (disc, 1.25rem padding-left)                            |
| `<li>`  | List item (0.2–0.25rem bottom margin)                                 |

**Do not use** inline styles, Tailwind classes, or `<div>` wrappers — they have no effect inside `v-html` with scoped styles.

**Example `content.html`:**

```html
<!doctype html>
<html lang="en">
  <body>
    <h1>Custom Exercises</h1>
    <p>
      You can now create fully custom exercises with your own name, muscles,
      equipment, and instructions.
    </p>

    <h2>What's included</h2>
    <ul>
      <li>Create a custom exercise template from the Library</li>
      <li>Add target muscles, secondary muscles, body parts, and equipment</li>
      <li>Write step-by-step instructions</li>
      <li>Upload a custom image or GIF</li>
    </ul>

    <h2>How to use it</h2>
    <p>
      Tap the <strong>+</strong> button in the Library Templates tab and fill in
      the form.
    </p>
  </body>
</html>
```

---

## Step 4 — Write `index.ts`

```typescript
import type { Announcement } from "@/types";
import content from "./content.html?raw";

const announcement: Announcement = {
  id: "your-slug", // must match folder name and be unique
  version: "0.12.0", // semver string matching the app release
  date: "2026-04-01", // ISO date string (YYYY-MM-DD) — used for sort order
  title: "Feature Title", // short label shown in Profile list and modal header
  content, // raw HTML imported above
};

export default announcement;
```

### `Announcement` interface reference

```typescript
interface Announcement {
  id: string; // unique slug — used as the acknowledged key in user storage
  version: string; // displayed as "v0.12.0" in the modal and profile list
  date: string; // ISO date — newest date = shown first
  title: string; // heading shown in modal and collapsible row
  content: string; // raw HTML string rendered via v-html
}
```

---

## How acknowledgement works

- On app load, `MainLayout` calls `loadUnacknowledged()` from `useAnnouncements`
- If any announcements have `id` values not yet in `user.announcements` (an object map stored in IndexedDB), the modal opens automatically
- When the user closes the modal, `acknowledgeAll()` is called, saving the ids to the user record
- In `ProfileView`, a **"New"** badge appears next to any announcement the user has not acknowledged; acknowledged ones still appear but without the badge

---

## How the glob loader works

`src/config/announcements/index.ts` discovers all entries automatically:

```typescript
const modules = import.meta.glob<AnnouncementModule>(
  "../../whatsNew/*/index.ts",
  { eager: true },
);

const ANNOUNCEMENTS: Announcement[] = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
```

**No imports are needed elsewhere** — just creating the folder and files is sufficient.

---

## Validation after adding

```bash
npm run lint && npm run type-check
```

Then verify in the dev server:

- Open the app — if the `id` has not been acknowledged by the current user, the WhatsNew modal appears automatically
- Navigate to Profile → "What's New" section — the new entry appears at the top (newest date first)
- A **"New"** badge is visible if unacknowledged
- Expand the entry — the HTML content renders correctly

### Force re-showing the modal (for testing)

The acknowledged state is stored per-user in IndexedDB under `user.announcements`. To re-trigger the modal during development, clear the database via DevTools → Application → IndexedDB → TrackGainzDB, then reload.

---

## Naming conventions summary

| Field     | Convention                              | Example                          |
| --------- | --------------------------------------- | -------------------------------- |
| `id`      | Lowercase kebab-case, unique            | `custom-exercises`               |
| folder    | Same as `id`                            | `src/whatsNew/custom-exercises/` |
| `version` | Semver matching the release             | `0.12.0`                         |
| `date`    | ISO 8601 (YYYY-MM-DD)                   | `2026-04-01`                     |
| `title`   | Short human-readable label (title case) | `Custom Exercises`               |
