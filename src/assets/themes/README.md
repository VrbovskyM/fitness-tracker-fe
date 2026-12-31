# Track Gainz Theme System

A semantic, multi-theme color system using OKLCH color format and CSS custom properties.

---

## File Structure

```
src/assets/themes/
├── index.css                         # Main entry point — imports everything in order
├── colors.css                        # Base OKLCH color palette (shared across all themes)
├── theme-dark-midnight.css           # Dark Midnight — blue/purple accents (default)
├── theme-dark-ember.css              # Dark Ember — orange/red accents
├── theme-dark-forest.css             # Dark Forest — teal/green accents
├── theme-dark-synthwave.css          # Dark Synthwave — pink/violet accents
├── theme-dark-obsidian.css           # Dark Obsidian — gold/amber accents, near-black
├── theme-light-solar.css             # Light Solar — amber/orange accents, warm cream
├── theme-light-arctic.css            # Light Arctic — cyan/blue accents, cool white
├── utilities.css                     # Semantic utility classes (theme-agnostic)
└── README.md                         # This file
```

`index.css` import order matters: colors → themes → utilities.

---

## Creating a New Theme — Complete Guide

This section is the authoritative reference for adding a new theme. Follow every step.

### Files to Modify (checklist)

- [ ] **Create** `src/assets/themes/theme-<dark|light>-<name>.css`
- [ ] **Edit** `src/types/index.ts` — add to `Theme` enum
- [ ] **Edit** `src/assets/themes/index.css` — add `@import`
- [ ] **Edit** `src/views/ProfileView.vue` — add to `availableThemes` array

---

### Step 1 — Create the CSS file

File naming convention: `theme-<dark|light>-<name>.css`

Examples:

- `theme-dark-ember.css`
- `theme-light-arctic.css`
- `theme-dark-neon.css`

The CSS selector must exactly match the enum value (see Step 2):

```css
[data-theme='dark-ember'] {
  /* all variables here */
}
```

**Never add `:root` to the selector.** All themes use only `[data-theme='name']`.
The default theme is set via `data-theme="dark-midnight"` on `<html>` in `index.html`.

---

### Step 2 — Add to Theme enum

File: `src/types/index.ts`

```ts
export enum Theme {
  DARK_MIDNIGHT = 'dark-midnight',
  DARK_EMBER = 'dark-ember', // your new theme
  LIGHT_SOLAR = 'light-solar',
}
```

The enum value string must exactly match the `[data-theme='...']` selector in your CSS file.

---

### Step 3 — Add the import to index.css

File: `src/assets/themes/index.css`

Add the import after the existing theme imports, before `utilities.css`:

```css
@import './colors.css';

@import './theme-dark-midnight.css';
@import './theme-dark-ember.css'; /* add here */
@import './theme-light-solar.css';

@import './utilities.css';
```

Import order within themes does not matter (all selectors are equal specificity).

---

### Step 4 — Register in ProfileView.vue

File: `src/views/ProfileView.vue`

Add an entry to the `availableThemes` array in the script:

```ts
const availableThemes: { value: Theme; label: string; swatches: string[] }[] = [
  {
    value: Theme.DARK_MIDNIGHT,
    label: 'Dark Midnight',
    swatches: ['#3b82f6', '#a855f7', '#1e2433'],
  },
  {
    value: Theme.DARK_EMBER, // your new theme
    label: 'Dark Ember',
    swatches: ['#f97316', '#ef4444', '#1c0b07'],
  },
]
```

**Swatches format** — always exactly 3 hex colors in this order:

1. **Primary accent color** (e.g. the main button/CTA color)
2. **Secondary accent color** (e.g. the secondary highlight color)
3. **Main background color** (the deepest surface, `--surface-main`)

Use hex approximations for the accents. Define `--surface-main` as an opaque six-digit hex color because the settings store also uses it for the browser theme color. Reuse that hex value for the third swatch.

---

### Step 5 — Define all CSS variables

Copy the full template from an existing theme file as your starting point.
`theme-dark-midnight.css` for dark themes, `theme-light-solar.css` for light themes.

Every variable listed below is **required**. Missing variables will fall back to browser defaults silently.

---

## CSS Variable Reference

All variables must be defined inside `[data-theme='your-theme-name'] { }`.

### SURFACE COLORS

Controls background layers. Follow an elevation hierarchy from darkest (main) to lightest (elevated).

```css
--surface-main           /* Deepest background — app root, behind everything */
--surface-main-50        /* Semi-transparent main — for modal overlays */
--surface-primary        /* Cards, panels, modals */
--surface-elevated       /* Inputs, buttons, raised elements */
--surface-hover          /* Interactive hover state (use alpha transparency) */
--surface-active         /* Pressed / selected state (use alpha transparency) */
--surface-subtle         /* Secondary containers, disabled areas */
--surface-muted          /* Very subtle highlights */
--surface-gray-subtle    /* Pills, tags, badges (neutral gray tint) */
```

**Dark theme lightness guidelines:**

| Surface              | Very Dark (Obsidian) | Standard Dark |
| -------------------- | -------------------- | ------------- |
| `--surface-main`     | 8–12%                | 18–22%        |
| `--surface-primary`  | 12–16%               | 25–30%        |
| `--surface-elevated` | 17–22%               | 35–40%        |

Steps between levels: 4–8% lightness. Larger steps = more dramatic depth.

**Light theme lightness guidelines:**

| Surface              | Value   |
| -------------------- | ------- |
| `--surface-main`     | 94–97%  |
| `--surface-primary`  | 99–100% |
| `--surface-elevated` | 88–93%  |

**Surface hue (the most important design decision):**

Every theme's surfaces should have a consistent hue that creates a subtle tinted atmosphere.
Keep chroma very low (0.008–0.035) so tint is felt but not garish.

| Theme personality          | Suggested hue | Example        |
| -------------------------- | ------------- | -------------- |
| Cool / professional / blue | 215–265       | Dark Midnight  |
| Warm / energetic / fire    | 25–50         | Dark Ember     |
| Nature / organic / green   | 150–165       | Dark Forest    |
| Synthwave / neon / purple  | 285–300       | Dark Synthwave |
| Luxury / near-black        | 265–275       | Dark Obsidian  |
| Warm / sunny / cream       | 80–90         | Light Solar    |
| Cold / crisp / icy         | 210–220       | Light Arctic   |

---

### ACCENT COLORS — PRIMARY

The main action color. Used for CTAs, active states, focus rings, progress bars.

```css
--accent-primary              /* Main color (500 level for dark, 500–600 for light) */
--accent-primary-hover        /* Hover state (one step darker, e.g. 600 level) */
--accent-primary-active       /* Pressed state (two steps darker, e.g. 700 level) */
--accent-primary-subtle       /* Translucent background (15–20% opacity) */
--accent-primary-muted        /* Very translucent background (8–10% opacity) */
--accent-primary-border       /* Translucent border (25–30% opacity) */
--accent-primary-stats        /* Bright version for stat displays (400 level for dark, 500 for light) */
--accent-primary-subtle-text  /* Text on subtle accent bg (300 level dark / 600–700 level light) */
```

---

### ACCENT COLORS — SECONDARY

A complementary accent for variety. Used for secondary highlights, badges, alternative buttons.

```css
--accent-secondary
--accent-secondary-hover
--accent-secondary-active
--accent-secondary-subtle
--accent-secondary-muted
--accent-secondary-border
--accent-secondary-stats
--accent-secondary-subtle-text
```

Same structure and opacity rules as primary.

---

### STATUS COLORS

Semantic feedback. Always use recognizable hues (green=success, red=danger, yellow=warning).

```css
/* Success — always green */
--status-success              /* green-500 (dark) or green-600 (light) */
--status-success-hover        /* green-600 (dark) or green-700 (light) */
--status-success-subtle       /* 15–20% opacity background */
--status-success-muted        /* 8–10% opacity background */
--status-success-text         /* green-400 (dark) or green-700 (light) */

/* Warning — yellow or amber */
--status-warning
--status-warning-hover
--status-warning-subtle
--status-warning-muted
--status-warning-text

/* Danger — always red */
--status-danger               /* red-600 */
--status-danger-hover         /* red-700 */
--status-danger-subtle        /* 15–20% opacity */
--status-danger-muted         /* 8–10% opacity */
--status-danger-text          /* red-400 (dark) or red-700 (light) */
--status-danger-hover-text    /* red-300 (dark) or red-800 (light) */
--status-danger-bg-hover      /* hover background for danger rows */

/* Info — blue or cyan */
--status-info
--status-info-hover
--status-info-subtle
--status-info-text
```

**Dark vs Light opacity values:**

- Dark themes: subtle = 20% (`/ 0.2`), muted = 10% (`/ 0.1`)
- Light themes: subtle = 15% (`/ 0.15`), muted = 8% (`/ 0.08`)

---

### TEXT COLORS

Five-level hierarchy from most to least prominent.

```css
--text-primary        /* Headings, body content */
--text-secondary      /* Descriptions, subheadings */
--text-muted          /* Hints, captions, secondary info */
--text-subtle         /* Placeholders, very de-emphasized */
--text-disabled       /* Non-interactive, greyed out */

--text-on-accent        /* Text sitting on a solid accent background */
--text-on-accent-subtle /* Text sitting on a subtle accent background */
```

**Dark themes:** `--text-primary: var(--color-white)` → gray-300 → gray-400 → gray-500 → gray-600

**Light themes:** Use custom OKLCH values tinted to match the surface hue:

```css
--text-primary: oklch(20% 0.015 <hue>); /* very dark */
--text-secondary: oklch(35% 0.02 <hue>);
--text-muted: oklch(48% 0.025 <hue>);
--text-subtle: oklch(60% 0.02 <hue>);
--text-disabled: oklch(72% 0.015 <hue>);
```

**`--text-on-accent`:**

- When accent is a mid-brightness color (500 level): use `var(--color-white)` for dark themes
- When accent is bright (400 level like gold/amber in Obsidian): use near-black so text is readable
- Light themes: usually `var(--color-white)` works for 500–700 level accents

---

### BORDER COLORS

```css
--border-default      /* Standard borders — containers, cards */
--border-subtle       /* Lighter — dividers, internal separators */
--border-muted        /* Very subtle — barely visible structure */
--border-accent       /* Matches accent primary — focus states, active */
--border-focus        /* Focus ring (usually same as --border-accent) */
```

**Dark theme borders:** Use the surface hue with low chroma and medium lightness:

```css
--border-default: oklch(28–32% 0.025–0.035 <hue>);
--border-subtle: oklch(<surface-primary-lightness>% <chroma> <hue> / 0.6);
--border-muted: oklch(<surface-main-lightness>% <chroma> <hue> / 0.3);
```

**Light theme borders:** Higher lightness values:

```css
--border-default: oklch(72–78% 0.015–0.025 <hue>);
--border-subtle: oklch(83–88% 0.01–0.015 <hue> / 0.8);
--border-muted: oklch(90–95% 0.008–0.012 <hue> / 0.5);
```

---

### SHADOW COLORS

```css
--shadow-color         /* Base shadow (neutral dark at medium opacity) */
--shadow-color-accent  /* Accent-tinted glow shadow */
```

```css
/* Dark themes */
--shadow-color: oklch(0% 0 0 / 0.3–0.5);
--shadow-color-accent: oklch(<accent-primary-lightness>% <chroma> <hue> / 0.15–0.2);

/* Light themes */
--shadow-color: oklch(25–35% 0.01–0.02 <hue> / 0.1–0.18);
--shadow-color-accent: oklch(<accent-primary-lightness>% <chroma> <hue> / 0.15–0.2);
```

---

### SKELETON COLORS

Loading state placeholders. Should be barely visible shimmer against their parent surface.

```css
--skeleton-base      /* On --surface-main */
--skeleton-surface   /* On --surface-primary */
--skeleton-elevated  /* On --surface-elevated */
--skeleton-muted     /* Subtle skeleton */
```

```css
/* Dark themes — tinted surface colors at 30–60% opacity */
--skeleton-base: oklch(<surface-primary-L>% <chroma> <hue> / 0.6);
--skeleton-surface: oklch(<surface-primary-L>% <chroma> <hue> / 0.3);
--skeleton-elevated: oklch(<surface-elevated-L>% <chroma> <hue> / 0.3);
--skeleton-muted: oklch(45–55% <low-chroma> <hue> / 0.3);

/* Light themes — warm/cool tints at 25–50% opacity */
--skeleton-base: oklch(78–82% 0.03–0.040 <hue> / 0.5);
--skeleton-surface: oklch(82–87% 0.025–0.035 <hue> / 0.4);
--skeleton-elevated: oklch(76–80% 0.035–0.045 <hue> / 0.35);
--skeleton-muted: oklch(72–78% 0.04–0.050 <hue> / 0.25);
```

---

### COMPONENT SPECIFIC

```css
--toggle-thumb-off   /* Toggle switch thumb color when in OFF state */
```

```css
/* Dark themes */
--toggle-thumb-off: var(--text-secondary);

/* Light themes */
--toggle-thumb-off: var(--accent-primary-stats);
```

---

### GRADIENT DEFINITIONS

Nine gradients — all required. Use the surface and accent variables already defined above.

```css
/* Surface gradients — used for card/panel backgrounds */
--gradient-surface: linear-gradient(to right, var(--surface-hover), var(--surface-subtle));
--gradient-surface-br: linear-gradient(
  to bottom right,
  <surface color / opacity>,
  <surface color / opacity>
);

/* Primary accent gradients */
--gradient-primary: linear-gradient(to right, var(--accent-primary), var(--accent-primary-hover));
--gradient-primary-br: linear-gradient(
  to bottom right,
  var(--accent-primary),
  var(--accent-primary-hover)
);

/* Secondary accent gradients */
--gradient-secondary: linear-gradient(
  to right,
  var(--accent-secondary),
  var(--accent-secondary-hover)
);
--gradient-secondary-br: linear-gradient(
  to bottom right,
  var(--accent-secondary),
  var(--accent-secondary-hover)
);

/* Danger gradients */
--gradient-danger: linear-gradient(to right, var(--status-danger), var(--status-danger-hover));
--gradient-danger-br: linear-gradient(
  to bottom right,
  var(--status-danger),
  var(--status-danger-hover)
);
--gradient-danger-subtle: linear-gradient(
  to right,
  var(--status-danger-muted),
  oklch(50.5% 0.213 27.518 / 0.05)
);
```

For `--gradient-surface-br`, use the hover and subtle surface values expressed as raw OKLCH (not `var()`) because gradients between `var()` values don't always interpolate correctly in all browsers:

```css
/* Dark theme example (Midnight) */
--gradient-surface-br: linear-gradient(
  to bottom right,
  oklch(27.8% 0.033 256.848 / 0.6),
  /* = surface-hover */ oklch(27.8% 0.033 256.848 / 0.3) /* = surface-subtle */
);

/* Light theme example (Solar) */
--gradient-surface-br: linear-gradient(
  to bottom right,
  oklch(100% 0.01 85 / 0.9),
  /* = surface-primary */ oklch(96% 0.015 85 / 0.7) /* = surface-main */
);
```

---

## Available Named Color Variables

These are defined in `colors.css` and can be referenced in any theme file using `var(--color-*)`.

### Gray (neutral)

| Variable           | OKLCH                    | Approx Hex |
| ------------------ | ------------------------ | ---------- |
| `--color-gray-50`  | `oklch(98.5% 0.002 248)` | `#f9fafb`  |
| `--color-gray-100` | `oklch(96.7% 0.003 265)` | `#f3f4f6`  |
| `--color-gray-200` | `oklch(92.8% 0.006 265)` | `#e5e7eb`  |
| `--color-gray-300` | `oklch(87.2% 0.010 258)` | `#d1d5db`  |
| `--color-gray-400` | `oklch(70.7% 0.022 261)` | `#9ca3af`  |
| `--color-gray-500` | `oklch(55.1% 0.027 264)` | `#6b7280`  |
| `--color-gray-600` | `oklch(44.6% 0.030 257)` | `#4b5563`  |
| `--color-gray-700` | `oklch(37.3% 0.034 260)` | `#374151`  |
| `--color-gray-800` | `oklch(27.8% 0.033 257)` | `#1f2937`  |
| `--color-gray-900` | `oklch(21.0% 0.034 265)` | `#111827`  |
| `--color-gray-950` | `oklch(13.0% 0.028 262)` | `#030712`  |

### Blue (hue ~260)

| Variable           | OKLCH                    | Approx Hex |
| ------------------ | ------------------------ | ---------- |
| `--color-blue-300` | `oklch(80.9% 0.105 252)` | `#93c5fd`  |
| `--color-blue-400` | `oklch(70.7% 0.165 255)` | `#60a5fa`  |
| `--color-blue-500` | `oklch(62.3% 0.214 260)` | `#3b82f6`  |
| `--color-blue-600` | `oklch(54.6% 0.245 263)` | `#2563eb`  |
| `--color-blue-700` | `oklch(48.8% 0.243 264)` | `#1d4ed8`  |

### Violet (hue ~293)

| Variable             | OKLCH                    | Approx Hex |
| -------------------- | ------------------------ | ---------- |
| `--color-violet-300` | `oklch(81.1% 0.111 294)` | `#c4b5fd`  |
| `--color-violet-400` | `oklch(70.2% 0.183 294)` | `#a78bfa`  |
| `--color-violet-500` | `oklch(60.6% 0.250 293)` | `#8b5cf6`  |
| `--color-violet-600` | `oklch(54.1% 0.281 293)` | `#7c3aed`  |
| `--color-violet-700` | `oklch(49.1% 0.270 293)` | `#6d28d9`  |

### Purple (hue ~304)

| Variable             | OKLCH                    | Approx Hex |
| -------------------- | ------------------------ | ---------- |
| `--color-purple-300` | `oklch(82.7% 0.119 303)` | `#d8b4fe`  |
| `--color-purple-400` | `oklch(71.4% 0.203 306)` | `#c084fc`  |
| `--color-purple-500` | `oklch(62.7% 0.265 304)` | `#a855f7`  |
| `--color-purple-600` | `oklch(55.4% 0.262 305)` | `#9333ea`  |
| `--color-purple-700` | `oklch(49.6% 0.234 305)` | `#7e22ce`  |

### Pink (hue ~354)

| Variable           | OKLCH                    | Approx Hex |
| ------------------ | ------------------------ | ---------- |
| `--color-pink-100` | `oklch(94.8% 0.028 342)` | `#fce7f3`  |
| `--color-pink-300` | `oklch(82.3% 0.120 346)` | `#f9a8d4`  |
| `--color-pink-400` | `oklch(71.8% 0.202 350)` | `#f472b6`  |
| `--color-pink-500` | `oklch(65.6% 0.241 354)` | `#ec4899`  |
| `--color-pink-600` | `oklch(59.2% 0.249 001)` | `#db2777`  |
| `--color-pink-700` | `oklch(52.5% 0.223 004)` | `#be185d`  |

### Red (hue ~25)

| Variable          | OKLCH                    | Approx Hex |
| ----------------- | ------------------------ | ---------- |
| `--color-red-300` | `oklch(80.8% 0.114 020)` | `#fca5a5`  |
| `--color-red-400` | `oklch(70.4% 0.191 022)` | `#f87171`  |
| `--color-red-500` | `oklch(63.7% 0.237 025)` | `#ef4444`  |
| `--color-red-600` | `oklch(57.7% 0.245 027)` | `#dc2626`  |
| `--color-red-700` | `oklch(50.5% 0.213 028)` | `#b91c1c`  |
| `--color-red-800` | `oklch(44.4% 0.177 027)` | `#991b1b`  |

### Orange (hue ~47)

| Variable             | OKLCH                    | Approx Hex |
| -------------------- | ------------------------ | ---------- |
| `--color-orange-100` | `oklch(95.4% 0.038 075)` | `#ffedd5`  |
| `--color-orange-300` | `oklch(83.7% 0.128 066)` | `#fdba74`  |
| `--color-orange-400` | `oklch(75.0% 0.183 056)` | `#fb923c`  |
| `--color-orange-500` | `oklch(70.5% 0.213 048)` | `#f97316`  |
| `--color-orange-600` | `oklch(64.6% 0.222 041)` | `#ea580c`  |
| `--color-orange-700` | `oklch(55.3% 0.195 038)` | `#c2410c`  |

### Amber (hue ~70–95)

| Variable            | OKLCH                    | Approx Hex |
| ------------------- | ------------------------ | ---------- |
| `--color-amber-300` | `oklch(87.9% 0.169 092)` | `#fcd34d`  |
| `--color-amber-400` | `oklch(82.8% 0.189 084)` | `#fbbf24`  |
| `--color-amber-500` | `oklch(76.9% 0.188 070)` | `#f59e0b`  |
| `--color-amber-600` | `oklch(66.6% 0.179 058)` | `#d97706`  |
| `--color-amber-700` | `oklch(55.5% 0.163 049)` | `#b45309`  |
| `--color-amber-900` | `oklch(41.4% 0.112 046)` | `#78350f`  |

### Yellow (hue ~86–102)

| Variable             | OKLCH                    | Approx Hex |
| -------------------- | ------------------------ | ---------- |
| `--color-yellow-400` | `oklch(85.2% 0.199 092)` | `#facc15`  |
| `--color-yellow-500` | `oklch(79.5% 0.184 086)` | `#eab308`  |
| `--color-yellow-600` | `oklch(68.1% 0.162 076)` | `#ca8a04`  |
| `--color-yellow-700` | `oklch(55.4% 0.135 066)` | `#a16207`  |

### Green (hue ~149–155)

| Variable            | OKLCH                    | Approx Hex |
| ------------------- | ------------------------ | ---------- |
| `--color-green-300` | `oklch(87.1% 0.150 154)` | `#86efac`  |
| `--color-green-400` | `oklch(79.2% 0.209 152)` | `#4ade80`  |
| `--color-green-500` | `oklch(72.3% 0.219 150)` | `#22c55e`  |
| `--color-green-600` | `oklch(62.7% 0.194 149)` | `#16a34a`  |
| `--color-green-700` | `oklch(52.7% 0.154 150)` | `#15803d`  |

### Teal (hue ~181–188)

| Variable           | OKLCH                    | Approx Hex |
| ------------------ | ------------------------ | ---------- |
| `--color-teal-100` | `oklch(95.3% 0.051 181)` | `#ccfbf1`  |
| `--color-teal-300` | `oklch(85.5% 0.138 181)` | `#5eead4`  |
| `--color-teal-400` | `oklch(77.7% 0.152 182)` | `#2dd4bf`  |
| `--color-teal-500` | `oklch(70.4% 0.140 183)` | `#14b8a6`  |
| `--color-teal-600` | `oklch(60.0% 0.118 185)` | `#0d9488`  |
| `--color-teal-700` | `oklch(51.1% 0.096 186)` | `#0f766e`  |

### Cyan (hue ~215–229)

| Variable           | OKLCH                    | Approx Hex |
| ------------------ | ------------------------ | ---------- |
| `--color-cyan-300` | `oklch(86.5% 0.127 207)` | `#67e8f9`  |
| `--color-cyan-400` | `oklch(78.9% 0.154 212)` | `#22d3ee`  |
| `--color-cyan-500` | `oklch(71.5% 0.143 215)` | `#06b6d4`  |
| `--color-cyan-600` | `oklch(60.9% 0.126 222)` | `#0891b2`  |
| `--color-cyan-700` | `oklch(52.0% 0.105 223)` | `#0e7490`  |
| `--color-cyan-800` | `oklch(45.0% 0.085 224)` | `#155e75`  |
| `--color-cyan-900` | `oklch(39.8% 0.070 227)` | `#164e63`  |

### Indigo (hue ~277)

| Variable             | OKLCH                    | Approx Hex |
| -------------------- | ------------------------ | ---------- |
| `--color-indigo-400` | `oklch(67.3% 0.182 277)` | `#818cf8`  |
| `--color-indigo-500` | `oklch(58.5% 0.233 277)` | `#6366f1`  |
| `--color-indigo-600` | `oklch(51.1% 0.262 277)` | `#4f46e5`  |

### Base

| Variable        | Value     |
| --------------- | --------- |
| `--color-white` | `#ffffff` |
| `--color-black` | `#000000` |

---

## Design Guidelines by Theme Type

### Dark Theme Recipe

```
1. Choose a surface hue (0–360). Low chroma (0.008–0.035) keeps it subtle.
2. Set surface levels: main (8–22%) → primary (+4–8%) → elevated (+6–10%)
3. Choose a primary accent (warm = orange/amber, cool = blue/cyan, bold = pink)
4. Choose a secondary accent (contrasting or complementary hue)
5. Borders: same hue as surfaces, lightness 22–32%, chroma slightly higher than surface
6. Text: white primary, then gray-300 / 400 / 500 / 600 hierarchy
7. Status colors: green/yellow/red/cyan — same for all dark themes (they work universally)
8. Skeletons: surface colors at 30–60% opacity
9. toggle-thumb-off: var(--text-secondary)
```

### Light Theme Recipe

```
1. Choose a surface hue. Cool (200–220) = clinical/crisp. Warm (75–95) = inviting/sunny.
2. Set surface levels: main (94–97%) → primary (99–100%) → elevated (88–93%)
3. Choose a primary accent (should pop against near-white — use 500–600 level)
4. Choose a secondary accent
5. Borders: same hue, lightness 72–90%
6. Text: dark, tinted to surface hue — oklch(20–72% / low chroma / same hue)
7. Status colors: use 600–700 level for text (darker = more contrast on light bg)
8. Skeletons: tinted at 25–50% opacity
9. toggle-thumb-off: var(--accent-primary-stats)
```

### Accent Color Opacity Reference

| Usage             | Dark themes | Light themes |
| ----------------- | ----------- | ------------ |
| subtle background | `/ 0.2`     | `/ 0.15`     |
| muted background  | `/ 0.1`     | `/ 0.08`     |
| border            | `/ 0.3`     | `/ 0.3`      |

---

## Complete Theme File Template

Use this as the starting point for any new theme. Replace `<theme-name>`, all OKLCH values, and all `var(--color-*)` references with your theme's values.

```css
/* ==========================================================================
   Track Gainz - <Theme Display Name>
   <One line describing the theme's vibe and target audience>
   ========================================================================== */

[data-theme='<theme-name>'] {
  /*
   * SURFACE COLORS
   */
  --surface-gray-subtle: oklch(<L>% <C> <H> / 0.2);
  --surface-main: #1b1922;
  --surface-primary: oklch(<L + 5>% <C> <H>);
  --surface-elevated: oklch(<L + 11>% <C> <H>);
  --surface-hover: oklch(<L + 11>% <C> <H> / 0.6);
  --surface-active: oklch(<L + 16>% <C> <H> / 0.8);
  --surface-subtle: oklch(<L + 5>% <C> <H> / 0.3);
  --surface-muted: oklch(<L + 5>% <C> <H> / 0.15);
  --surface-main-50: oklch(<L>% <C> <H> / 0.5);

  /*
   * ACCENT COLORS - PRIMARY
   */
  --accent-primary: var(--color-<hue>-500);
  --accent-primary-hover: var(--color-<hue>-600);
  --accent-primary-active: var(--color-<hue>-700);
  --accent-primary-subtle: oklch(<accent-L>% <accent-C> <accent-H> / 0.2);
  --accent-primary-muted: oklch(<accent-L>% <accent-C> <accent-H> / 0.1);
  --accent-primary-border: oklch(<accent-L>% <accent-C> <accent-H> / 0.3);
  --accent-primary-stats: var(--color-<hue>-400);
  --accent-primary-subtle-text: var(--color-<hue>-300);

  /*
   * ACCENT COLORS - SECONDARY
   */
  --accent-secondary: var(--color-<hue2>-500);
  --accent-secondary-hover: var(--color-<hue2>-600);
  --accent-secondary-active: var(--color-<hue2>-700);
  --accent-secondary-subtle: oklch(<accent2-L>% <accent2-C> <accent2-H> / 0.2);
  --accent-secondary-muted: oklch(<accent2-L>% <accent2-C> <accent2-H> / 0.1);
  --accent-secondary-border: oklch(<accent2-L>% <accent2-C> <accent2-H> / 0.3);
  --accent-secondary-stats: var(--color-<hue2>-400);
  --accent-secondary-subtle-text: var(--color-<hue2>-300);

  /*
   * STATUS COLORS
   */
  --status-success: var(--color-green-500);
  --status-success-hover: var(--color-green-600);
  --status-success-subtle: oklch(72.3% 0.219 149.579 / 0.2);
  --status-success-muted: oklch(72.3% 0.219 149.579 / 0.1);
  --status-success-text: var(--color-green-400);

  --status-warning: var(--color-yellow-500);
  --status-warning-hover: var(--color-yellow-600);
  --status-warning-subtle: oklch(79.5% 0.184 86.047 / 0.2);
  --status-warning-muted: oklch(79.5% 0.184 86.047 / 0.1);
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

  /*
   * TEXT COLORS
   */
  --text-primary: var(--color-white); /* or custom for light themes */
  --text-secondary: var(--color-gray-300);
  --text-muted: var(--color-gray-400);
  --text-subtle: var(--color-gray-500);
  --text-disabled: var(--color-gray-600);
  --text-on-accent: var(--color-white);
  --text-on-accent-subtle: var(--color-<hue>-100);

  /*
   * BORDER COLORS
   */
  --border-default: oklch(<L + 20>% <C + 0.005> <H>);
  --border-subtle: oklch(<L + 11>% <C> <H> / 0.6);
  --border-muted: oklch(<L>% <C> <H> / 0.3);
  --border-accent: var(--accent-primary);
  --border-focus: var(--accent-primary);

  /*
   * SKELETON COLORS
   */
  --skeleton-base: oklch(<surface-primary-L>% <C> <H> / 0.6);
  --skeleton-surface: oklch(<surface-primary-L>% <C> <H> / 0.3);
  --skeleton-elevated: oklch(<surface-elevated-L>% <C> <H> / 0.3);
  --skeleton-muted: oklch(50% <C> <H> / 0.3);

  /*
   * COMPONENT SPECIFIC
   */
  --toggle-thumb-off: var(--text-secondary); /* light themes: var(--accent-primary-stats) */

  /*
   * SHADOW COLORS
   */
  --shadow-color: oklch(0% 0 0 / 0.3);
  --shadow-color-accent: oklch(<accent-L>% <accent-C> <accent-H> / 0.2);

  /*
   * GRADIENT DEFINITIONS
   */
  --gradient-surface: linear-gradient(to right, var(--surface-hover), var(--surface-subtle));
  --gradient-surface-br: linear-gradient(
    to bottom right,
    oklch(<surface-primary-L>% <C> <H> / 0.6),
    oklch(<surface-primary-L>% <C> <H> / 0.3)
  );
  --gradient-primary: linear-gradient(to right, var(--accent-primary), var(--accent-primary-hover));
  --gradient-primary-br: linear-gradient(
    to bottom right,
    var(--accent-primary),
    var(--accent-primary-hover)
  );
  --gradient-secondary: linear-gradient(
    to right,
    var(--accent-secondary),
    var(--accent-secondary-hover)
  );
  --gradient-secondary-br: linear-gradient(
    to bottom right,
    var(--accent-secondary),
    var(--accent-secondary-hover)
  );
  --gradient-danger: linear-gradient(to right, var(--status-danger), var(--status-danger-hover));
  --gradient-danger-br: linear-gradient(
    to bottom right,
    var(--status-danger),
    var(--status-danger-hover)
  );
  --gradient-danger-subtle: linear-gradient(
    to right,
    var(--status-danger-muted),
    oklch(50.5% 0.213 27.518 / 0.05)
  );
}
```

---

## Switching Themes at Runtime

Themes are activated by setting `data-theme` on `<html>`. The `settingsStore` handles this automatically:

```ts
// settingsStore.ts — applyTheme()
document.documentElement.setAttribute('data-theme', 'dark-ember')
```

The default theme is pre-set in `index.html` to avoid flash before JS loads:

```html
<html data-theme="dark-midnight"></html>
```

### Available Themes

| Enum                   | Value            | File                       | Swatches                    |
| ---------------------- | ---------------- | -------------------------- | --------------------------- |
| `Theme.DARK_MIDNIGHT`  | `dark-midnight`  | `theme-dark-midnight.css`  | Blue + Purple + Dark        |
| `Theme.DARK_EMBER`     | `dark-ember`     | `theme-dark-ember.css`     | Orange + Red + Warm Dark    |
| `Theme.DARK_FOREST`    | `dark-forest`    | `theme-dark-forest.css`    | Teal + Green + Forest Dark  |
| `Theme.DARK_SYNTHWAVE` | `dark-synthwave` | `theme-dark-synthwave.css` | Pink + Violet + Purple Dark |
| `Theme.DARK_OBSIDIAN`  | `dark-obsidian`  | `theme-dark-obsidian.css`  | Gold + Orange + Near Black  |
| `Theme.LIGHT_SOLAR`    | `light-solar`    | `theme-light-solar.css`    | Amber + Orange + Warm Cream |
| `Theme.LIGHT_ARCTIC`   | `light-arctic`   | `theme-light-arctic.css`   | Cyan + Blue + Cool White    |

---

## Usage in Vue Components

**Rule: Never use raw Tailwind color classes in templates.** Use only the semantic utility classes.

```vue
<!-- Wrong — breaks all non-default themes -->
<div class="bg-gray-800 border border-gray-700 text-white"></div>
```

Tailwind classes for layout, spacing, sizing, flex, grid, rounded, shadow, transitions are fine.
Only **color-related** classes must use the semantic system.

---

## Utility Classes Reference

All classes are defined in `utilities.css`. They map 1:1 to CSS variables.

### Backgrounds

| Class                   | Variable                  |
| ----------------------- | ------------------------- |
| `.bg-main`              | `--surface-main`          |
| `.bg-surface`           | `--surface-primary`       |
| `.bg-elevated`          | `--surface-elevated`      |
| `.bg-hover`             | `--surface-hover`         |
| `.bg-subtle`            | `--surface-subtle`        |
| `.bg-muted`             | `--surface-muted`         |
| `.bg-accent`            | `--accent-primary`        |
| `.bg-accent-subtle`     | `--accent-primary-subtle` |
| `.bg-accent-muted`      | `--accent-primary-muted`  |
| `.bg-accent-secondary`  | `--accent-secondary`      |
| `.bg-success`           | `--status-success`        |
| `.bg-success-subtle`    | `--status-success-subtle` |
| `.bg-warning`           | `--status-warning`        |
| `.bg-warning-subtle`    | `--status-warning-subtle` |
| `.bg-danger`            | `--status-danger`         |
| `.bg-danger-subtle`     | `--status-danger-subtle`  |
| `.bg-info`              | `--status-info`           |
| `.bg-skeleton-base`     | `--skeleton-base`         |
| `.bg-skeleton-surface`  | `--skeleton-surface`      |
| `.bg-skeleton-elevated` | `--skeleton-elevated`     |
| `.bg-skeleton-muted`    | `--skeleton-muted`        |

### Text

| Class                    | Variable                 |
| ------------------------ | ------------------------ |
| `.text-primary`          | `--text-primary`         |
| `.text-secondary`        | `--text-secondary`       |
| `.text-muted`            | `--text-muted`           |
| `.text-subtle`           | `--text-subtle`          |
| `.text-disabled`         | `--text-disabled`        |
| `.text-on-accent`        | `--text-on-accent`       |
| `.text-accent`           | `--accent-primary`       |
| `.text-accent-stats`     | `--accent-primary-stats` |
| `.text-accent-secondary` | `--accent-secondary`     |
| `.text-success`          | `--status-success`       |
| `.text-warning`          | `--status-warning`       |
| `.text-danger`           | `--status-danger`        |
| `.text-danger-text`      | `--status-danger-text`   |
| `.text-info`             | `--status-info`          |

### Borders

| Class             | Variable           |
| ----------------- | ------------------ |
| `.border-default` | `--border-default` |
| `.border-subtle`  | `--border-subtle`  |
| `.border-muted`   | `--border-muted`   |
| `.border-accent`  | `--border-accent`  |
| `.border-success` | `--status-success` |
| `.border-warning` | `--status-warning` |
| `.border-danger`  | `--status-danger`  |
| `.border-info`    | `--status-info`    |

### Gradients

| Class                    | Variable                  |
| ------------------------ | ------------------------- |
| `.gradient-surface`      | `--gradient-surface`      |
| `.gradient-surface-br`   | `--gradient-surface-br`   |
| `.gradient-primary`      | `--gradient-primary`      |
| `.gradient-primary-br`   | `--gradient-primary-br`   |
| `.gradient-secondary`    | `--gradient-secondary`    |
| `.gradient-secondary-br` | `--gradient-secondary-br` |
| `.gradient-danger`       | `--gradient-danger`       |
| `.gradient-danger-br`    | `--gradient-danger-br`    |

All background, text, and border classes support `hover:` prefix: `hover:bg-hover`, `hover:text-accent`, `hover:border-accent`, etc.

---

## OKLCH Color Format

```css
oklch(lightness% chroma hue)
oklch(lightness% chroma hue / alpha)
```

| Parameter | Range   | Notes                         |
| --------- | ------- | ----------------------------- |
| Lightness | 0%–100% | 0 = black, 100 = white        |
| Chroma    | 0–~0.4  | 0 = gray, higher = more vivid |
| Hue       | 0–360   | Color wheel angle             |
| Alpha     | 0–1     | Optional opacity              |

**Hue reference:**

| Hue     | Color                |
| ------- | -------------------- |
| 0 / 360 | Red                  |
| 30–50   | Orange               |
| 60–90   | Yellow / Amber       |
| 120     | Green                |
| 150–165 | Emerald / Teal-green |
| 180     | Cyan                 |
| 210–230 | Sky / Cyan-blue      |
| 240–270 | Blue                 |
| 280–300 | Purple / Violet      |
| 300–320 | Magenta / Pink       |
| 340–360 | Pink-red             |

**Why OKLCH?** Perceptually uniform — same lightness value = same perceived brightness across all hues. Makes it easy to create balanced color hierarchies without manual tweaking.

---

## Color Psychology Quick Reference

| Color         | Emotion                   | Good for                   |
| ------------- | ------------------------- | -------------------------- |
| Blue          | Trust, calm, professional | Default, corporate, tech   |
| Teal          | Balance, clarity, modern  | Wellness, outdoor, nature  |
| Green         | Growth, nature, success   | Health, outdoors, progress |
| Amber/Gold    | Warmth, luxury, energy    | Premium, warm energy       |
| Orange        | Enthusiasm, power, fire   | Intensity, fitness, action |
| Red           | Urgency, passion, danger  | Alerts, power, CTAs        |
| Pink          | Bold, playful, vibrant    | Aesthetic, lifestyle       |
| Purple/Violet | Creativity, mystery       | Synthwave, neon, EDM       |
| Gray          | Neutral, balanced         | Default dark, minimal      |

---

## Troubleshooting

**Theme not applying when `data-theme` is on `<html>`:**

- Confirm the selector in your CSS file exactly matches the attribute value
- Confirm no other theme is using `:root` (which would override all `[data-theme]` selectors on `<html>`)
- Check `index.css` includes the `@import` for your new theme file

**Colors look wrong / unexpected:**

- Verify OKLCH values: lightness 0–100%, chroma 0–0.4, hue 0–360
- Confirm `colors.css` is imported before theme files in `index.css`
- Check for typos in `var(--color-*)` references — missing variables fail silently

**Text not visible:**

- Verify 4.5:1 contrast minimum between `--text-primary` and `--surface-main`
- For light themes, ensure text colors are dark enough (lightness < 50%)
- For dark themes, ensure text is light enough (lightness > 70%)

**Toggle switch invisible:**

- Confirm `--toggle-thumb-off` is defined
- Dark themes: use `var(--text-secondary)` (should contrast with surface)
- Light themes: use `var(--accent-primary-stats)` (colored thumb on light bg)

**Skeleton not visible:**

- Check opacity values (0.3–0.6 for dark, 0.25–0.5 for light)
- Skeleton must contrast with the surface it appears on

**New theme not appearing in UI:**

- Confirm `Theme` enum updated in `src/types/index.ts`
- Confirm entry added to `availableThemes` array in `src/views/ProfileView.vue`

---

## Examples in Repository

Study these as reference implementations before creating a new theme:

| File                      | Type                               | Key characteristics                |
| ------------------------- | ---------------------------------- | ---------------------------------- |
| `theme-dark-midnight.css` | Dark, neutral surfaces             | Standard dark, blue/purple accents |
| `theme-dark-obsidian.css` | Dark, very dark surfaces (8% main) | Gold accent on near-black          |
| `theme-dark-ember.css`    | Dark, warm-hued surfaces           | Orange/red accents, fire vibe      |
| `theme-light-solar.css`   | Light, warm surfaces               | Amber/orange accents, cream bg     |
| `theme-light-arctic.css`  | Light, cool surfaces               | Cyan/blue accents, white bg        |
