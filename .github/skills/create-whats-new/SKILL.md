---
name: Add a "What's New" Announcement
description: Learn how to create a new "What's New" announcement that surfaces to users after an
---

# Skill: Add a What's New Announcement

Simple, fun, and automatic — drop a little note that pops up when the app
updates.

### Where it shows

- **WhatsNewModal** (`src/components/domain/announcements/WhatsNewModal.vue`)
  – auto-opens if the user hasn’t seen it yet
- **Profile → What’s New** (`src/views/ProfileView.vue`) – list with “New” badges

All the heavy lifting happens via a glob. You just add a folder; the loader
finds it and the UI does the rest.

### Quick checklist

- [ ] `src/whatsNew/<slug>/` directory
- [ ] `content.html` (raw HTML message)
- [ ] `index.ts` (exports the announcement)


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

## write the HTML

The content file is rendered with `v-html` and scoped CSS lives in the
modal/profile components. Only these tags are styled:

- `<h1>` — section title
- `<h2>` — subsection
- `<p>` — normal paragraph
- `<ul>/<li>` — bullet lists

No wrappers, no Tailwind. Treat it like a tiny web page.

**tiny example**:

```html
<!doctype html>
<html lang="en">
  <body>
    <h1>Custom exercises</h1>
    <p>Build your own moves with name, muscles and a GIF.</p>
  </body>
</html>
```

---

## index.ts (the object)

Paste this boilerplate and change the fields:

```ts
import type { Announcement } from '@/types'
import content from './content.html?raw'

const announcement: Announcement = {
  id: 'your-slug',
  version: '0.13.2',
  date: '2026-03-01',
  title: 'Short title',
  content,
}
export default announcement
```

Fields:

```ts
interface Announcement {
  id: string
  version: string
  date: string // ISO yyyy-mm-dd
  title: string
  content: string
}
```

---

## testing & notes

- `npm run lint && npm run type-check` first
- open the app: modal pops if the id isn’t yet in
  `user.announcements` (IndexedDB)
- head to Profile → What’s New for the list; unseen items get a
  **New** badge

*Tip:* clear TrackGainzDB in DevTools to force the modal during dev.

Loader magic lives here:

```ts
const modules = import.meta.glob<AnnouncementModule>(
  "../../whatsNew/*/index.ts",
  { eager: true },
)
const ANNOUNCEMENTS: Announcement[] = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
```

No other code changes required.

---

## naming cheat-sheet

| field   | example             |
|---------|---------------------|
| id      | `custom-exercises`  |
| folder  | same as id          |
| version | `0.13.2`            |
| date    | `2026-03-01`        |
| title   | `Custom Exercises`  |
