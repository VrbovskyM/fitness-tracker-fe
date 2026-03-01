---
name: Add a New Theme
description: A step-by-step guide to creating and integrating a new theme into the Track Gainz
---

# Skill: Add a New Theme

This skill covers every step required to add a new theme to the Track Gainz fitness tracker app.

## Overview

Themes are scoped CSS files using the OKLCH color format. Each theme defines CSS custom properties under a `[data-theme='<name>']` selector. The active theme is applied by setting the `data-theme` attribute on `<html>` via `settingsStore.setTheme()`.

**Files to touch (checklist):**

- [ ] Create `src/assets/themes/theme-<dark|light>-<name>.css`
- [ ] Edit `src/assets/themes/index.css` — add `@import`
- [ ] Edit `src/types/index.ts` — add to `Theme` enum
- [ ] Edit `src/views/ProfileView.vue` — add to `darkThemes` or `lightThemes` array

---

## Step 1 — Create the CSS file

**Naming convention:** `theme-<dark|light>-<name>.css`

The `[data-theme='...']` selector must exactly match the enum value you will add in Step 3.

Copy the full block from `theme-dark-midnight.css` (for dark) or `theme-light-solar.css` (for light) as a starting point and change every variable.

**Never add `:root` to the selector.** Only `[data-theme='your-name']`.

### Required variable groups (all must be defined)

```css
[data-theme='dark-example'] {
  /* SURFACE COLORS */
  --surface-gray-subtle
  --surface-main
  --surface-primary
  --surface-elevated
  --surface-hover
  --surface-active
  --surface-subtle
  --surface-muted
  --surface-main-50

  /* ACCENT COLORS - PRIMARY */
  --accent-primary
  --accent-primary-hover
  --accent-primary-active
  --accent-primary-subtle        /* oklch(... / 0.2) dark, / 0.15 light */
  --accent-primary-muted         /* oklch(... / 0.1) dark, / 0.08 light */
  --accent-primary-border        /* oklch(... / 0.3) */
  --accent-primary-stats         /* 400-level color for stats display */
  --accent-primary-subtle-text   /* 300-level for pills/tags */

  /* ACCENT COLORS - SECONDARY */
  --accent-secondary
  --accent-secondary-hover
  --accent-secondary-active
  --accent-secondary-subtle
  --accent-secondary-muted
  --accent-secondary-border
  --accent-secondary-stats
  --accent-secondary-subtle-text

  /* STATUS COLORS */
  --status-success / -hover / -subtle / -muted / -text
  --status-warning / -hover / -subtle / -muted / -text
  --status-danger / -hover / -subtle / -muted / -text / -hover-text / -bg-hover
  --status-info / -hover / -subtle / -text

  /* TEXT COLORS */
  --text-primary
  --text-secondary
  --text-muted
  --text-subtle
  --text-disabled
  --text-on-accent
  --text-on-accent-subtle

  /* BORDER COLORS */
  --border-default
  --border-subtle
  --border-muted
  --border-accent
  --border-focus

  /* SKELETON COLORS */
  --skeleton-base
  --skeleton-surface
  --skeleton-elevated
  --skeleton-muted

  /* COMPONENT SPECIFIC */
  --toggle-thumb-off    /* dark: var(--text-secondary)  light: var(--accent-primary-stats) */

  /* SHADOW COLORS */
  --shadow-color
  --shadow-color-accent

  /* GRADIENT DEFINITIONS */
  --gradient-surface
  --gradient-surface-br
  --gradient-primary
  --gradient-primary-br
  --gradient-secondary
  --gradient-secondary-br
  --gradient-danger
  --gradient-danger-br
  --gradient-danger-subtle
}
```

### Dark theme surface lightness guidelines

| Variable             | Standard dark | Very dark (Obsidian-like) |
| -------------------- | ------------- | ------------------------- |
| `--surface-main`     | 18–22%        | 8–12%                     |
| `--surface-primary`  | 25–30%        | 12–16%                    |
| `--surface-elevated` | 35–40%        | 17–22%                    |

Steps between levels: 4–8% lightness. Keep chroma very low (0.008–0.035).

### Light theme surface lightness guidelines

| Variable             | Value   |
| -------------------- | ------- |
| `--surface-main`     | 94–97%  |
| `--surface-primary`  | 99–100% |
| `--surface-elevated` | 88–93%  |

### Status colors (same for all dark themes — copy from midnight)

```css
--status-success: var(--color-green-500);
--status-success-hover: var(--color-green-600);
--status-success-subtle: oklch(72.3% 0.219 149.579 / 0.2);
--status-success-muted: oklch(72.3% 0.219 149.579 / 0.1);
--status-success-text: var(--color-green-400);

--status-warning: var(--color-yellow-500);
--status-warning-hover: var(--color-yellow-600);
--status-warning-subtle: oklch(79.5% 0.184 86.047 / 0.2);
--status-warning-muted: oklch(68.1% 0.162 75.834 / 0.1);
--status-warning-text: var(--color-yellow-400);

--status-danger: var(--color-red-600);
--status-danger-hover: var(--color-red-700);
--status-danger-subtle: oklch(57.7% 0.245 27.325 / 0.2);
--status-danger-muted: oklch(57.7% 0.245 27.325 / 0.1);
--status-danger-text: var(--color-red-400);
--status-danger-hover-text: var(--color-red-300);
--status-danger-bg-hover: oklch(70.4% 0.191 22.216 / 0.15);

--status-info: var(--color-cyan-600);
--status-info-hover: var(--color-cyan-700);
--status-info-subtle: oklch(60.9% 0.126 221.723 / 0.2);
--status-info-text: var(--color-cyan-400);
```

For light themes adjust status text to 600–700 level (darker for contrast) and reduce opacity: subtle `/ 0.15`, muted `/ 0.08`.

### Available named color variables (from `colors.css`)

Use `var(--color-<hue>-<level>)`. Available: gray, blue, violet, purple, pink, red, orange, amber, yellow, green, teal, cyan, indigo. Levels: 50–950 (not all shades exist for every hue — check `colors.css`).

Base: `var(--color-white)`, `var(--color-black)`

### OKLCH format reference

```
oklch(lightness% chroma hue)
oklch(lightness% chroma hue / alpha)
```

- Lightness: 0–100%
- Chroma: 0–~0.4 (0 = gray, higher = vivid)
- Hue: 0–360 (orange=30–50, yellow=60–90, green=120, teal=150–165, blue=240–270, purple=280–300, pink=300–340)

### Gradient notes

For `--gradient-surface-br`, express colors as raw OKLCH values (not `var()`) to ensure correct interpolation across browsers:

```css
--gradient-surface-br: linear-gradient(
  to bottom right,
  oklch(27.8% 0.033 256.848 / 0.6),
  oklch(27.8% 0.033 256.848 / 0.3)
);
```

---

## Step 2 — Add `@import` to `index.css`

File: `src/assets/themes/index.css`

Add the new import after the existing theme imports, before `utilities.css`:

```css
@import "./colors.css";

@import "./theme-light-solar.css";
/* ... other themes ... */
@import "./theme-dark-midnight.css";
@import "./theme-dark-your-new-theme.css"; /* add here */

@import "./utilities.css";
```

Import order within themes does not matter (all selectors are equal specificity).

---

## Step 3 — Add to `Theme` enum

File: `src/types/index.ts`

```typescript
export enum Theme {
  DARK_MIDNIGHT = "dark-midnight",
  DARK_EMBER = "dark-ember",
  // ... existing themes ...
  DARK_YOUR_THEME = "dark-your-theme", // add here
  LIGHT_SOLAR = "light-solar",
  // ...
}
```

The enum value string **must exactly match** the `[data-theme='...']` selector in the CSS file.

---

## Step 4 — Register in `ProfileView.vue`

File: `src/views/ProfileView.vue`

Add to the `darkThemes` array (for dark) or `lightThemes` array (for light):

```typescript
const darkThemes: { value: Theme; label: string; swatches: string[] }[] = [
  // ... existing entries ...
  {
    value: Theme.DARK_YOUR_THEME,
    label: "Dark Your Theme",
    swatches: ["#hexAccentPrimary", "#hexAccentSecondary", "#hexSurfaceMain"],
  },
];
```

**Swatches — always exactly 3 hex values in this order:**

1. Primary accent color (main CTA color)
2. Secondary accent color (secondary highlight)
3. Main background color (`--surface-main`)

Use hex approximations of the OKLCH values for browser compatibility.

---

## Validation after adding

```bash
npm run lint && npm run type-check
```

Then run the dev server and verify:

- Theme appears in the Profile view grid under Dark or Light column
- Clicking it switches the UI instantly
- All colors look correct — no invisible text, no missing borders
- Toggle switches are visible
- Skeleton loaders are visible against their parent surfaces

---

## Troubleshooting

| Problem                      | Cause                    | Fix                                                    |
| ---------------------------- | ------------------------ | ------------------------------------------------------ |
| Theme not applying           | Selector mismatch        | Enum value must exactly equal `[data-theme='...']`     |
| Colors look wrong            | OKLCH out of range       | Chroma max ~0.4, lightness 0–100%                      |
| Text not visible             | Contrast too low         | Dark: text lightness >70%. Light: text lightness <50%  |
| Toggle invisible             | Missing variable         | Set `--toggle-thumb-off`                               |
| Skeleton invisible           | Opacity too low          | Use 0.3–0.6 dark, 0.25–0.5 light                       |
| Not in UI                    | Missing array entry      | Add to `darkThemes`/`lightThemes` in `ProfileView.vue` |
| Colors.css reference missing | Typo in `var(--color-*)` | Check `colors.css` for available names                 |
