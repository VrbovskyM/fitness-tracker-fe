---
name: Add a "What's New" Announcement
description: Learn how to create a new "What's New" announcement that surfaces to users after an update.
---

# Skill: Add a What's New Announcement

Simple, fun, and automatic — drop a little note that pops up when the app updates.

### Where it shows

- **WhatsNewModal** (`src/components/domain/announcements/WhatsNewModal.vue`)
  – auto-opens if the user hasn't seen it yet
- **Profile → What's New** (`src/views/ProfileView.vue`) – list with "New" badges

All the heavy lifting happens via a glob. You just add a folder; the loader finds it and the UI does the rest.

### Quick checklist

- [ ] `src/whatsNew/<slug>/` directory
- [ ] `content.html` (raw HTML message)
- [ ] `index.ts` (exports the announcement)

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

## Step 3 — Write the HTML

The content file is rendered with `v-html`. Use inline styles only — no Tailwind, no external CSS.

### Supported elements

| Element              | Purpose                               |
| -------------------- | ------------------------------------- |
| `<h1>`               | Main title (include an emoji)         |
| `<h2>`               | Subsection heading (include an emoji) |
| `<p>`                | Normal paragraph                      |
| `<ul>/<li>`          | Bullet lists                          |
| `<strong>`           | Bold inline text                      |
| `<div style="...">`  | Layout wrapper (flex row for pills)   |
| `<span style="...">` | Colored pill / badge                  |

### Design: pill badges (preferred)

Use inline-styled pill `<span>` elements to highlight named items (themes, features, modes, etc.).
Group them inside a flex `<div>` so they wrap naturally.

**Pill template:**

```html
<span
  style="
    background: #HEX;
    color: #HEX;
    padding: 5px 12px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 500;
  "
  >Label</span
>
```

**Full example** (`themes-revamp/content.html`):

```html
<!doctype html>
<html lang="en">
  <body>
    <h1>🎨 Pick Your Vibe</h1>
    <p>13 brand-new themes just dropped. Dark moods, light feels — find yours.</p>

    <h2>🌙 Dark</h2>
    <div style="display: flex; flex-wrap: wrap; gap: 8px; margin: 10px 0">
      <span
        style="
          background: #3b82f6;
          color: #fff;
          padding: 5px 12px;
          border-radius: 999px;
          font-size: 13px;
          font-weight: 500;
        "
        >Midnight</span
      >
      <span
        style="
          background: #f97316;
          color: #fff;
          padding: 5px 12px;
          border-radius: 999px;
          font-size: 13px;
          font-weight: 500;
        "
        >Ember</span
      >
    </div>

    <p>Head to <strong>Profile</strong> to try them out ✨</p>
  </body>
</html>
```

### When to use pills vs lists

| Situation                            | Use                                |
| ------------------------------------ | ---------------------------------- |
| Named items (themes, modes, formats) | Pill badges in a flex wrap `<div>` |
| Steps or fixes                       | `<ul>/<li>` bullet list            |
| Short single-feature note            | Just `<h1>` + `<p>`                |

### Color guidance for pills

Pick colors that contrast well. Light-background pills need a dark text color and vice versa.

```html
<!-- Dark background → white text -->
<span style="background: #3b82f6; color: #fff; ...">Blue</span>

<!-- Light background → dark text -->
<span style="background: #fef3c7; color: #92400e; ...">Amber</span>

<!-- Colored background → matching tint text -->
<span style="background: #4c1d95; color: #a78bfa; ...">Lavender</span>
```

---

## Step 4 — index.ts (the object)

Paste this boilerplate and fill in the fields:

```ts
import type { Announcement } from '@/types'
import content from './content.html?raw'

const announcement: Announcement = {
  id: 'your-slug', // must match folder name
  version: '0.14.0', // current app version
  date: '2026-03-01', // ISO yyyy-mm-dd
  title: 'Short title', // shown in the list header
  content,
}

export default announcement
```

Fields:

```ts
interface Announcement {
  id: string // unique slug, matches folder name
  version: string // app version this shipped in
  date: string // ISO yyyy-mm-dd, used for sort order (newest first)
  title: string // 2–5 words shown in the accordion header
  content: string // injected automatically from the ?raw import
}
```

---

## Step 5 — Test

```bash
npm run lint && npm run type-check
```

Then open the app:

- The modal auto-pops if the `id` isn't yet in `user.announcements` (IndexedDB).
- Head to **Profile → What's New** for the full list — unseen items get a **New** badge.

_Tip:_ clear `TrackGainzDB` in DevTools → Application → Storage to force the modal during dev.

---

## How the loader works

No other code changes are required. The glob in `src/config/announcements/index.ts` picks up new folders automatically:

```ts
const modules = import.meta.glob<AnnouncementModule>('../../whatsNew/*/index.ts', { eager: true })

const ANNOUNCEMENTS: Announcement[] = Object.values(modules)
  .map((m) => m.default)
  .filter((a): a is Announcement => !!a?.id)
  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
```

---

## Naming cheat-sheet

| field   | example            |
| ------- | ------------------ |
| id      | `custom-exercises` |
| folder  | same as id         |
| version | `0.14.0`           |
| date    | `2026-03-01`       |
| title   | `Custom Exercises` |
