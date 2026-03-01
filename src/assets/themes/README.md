# Track Gainz Theme System

A semantic, multi-theme color system using OKLCH color format and CSS custom properties.

## File Structure

```
src/assets/themes/
├── index.css                    # Main entry point - imports everything
├── colors.css                   # Base OKLCH color definitions (shared)
├── theme-dark.css              # Dark theme (default)
├── theme-solar.css             # Light solar/amber theme (example)
├── utilities.css               # Semantic utility classes
├── migration-guide.css         # Migration reference
└── README.md                   # This file
```

## Architecture

### 1. Base Colors (`colors.css`)

- Defines raw OKLCH color values
- Shared across ALL themes
- Never reference these directly in components

### 2. Theme Files (`theme-*.css`)

Each theme maps base colors to semantic tokens. Themes are NOT wrapped in selectors - they define `:root` variables directly.

#### Required CSS Variable Categories

##### SURFACE COLORS

Background colors for different elevation levels:

```css
--surface-main              /* Deepest background - app root */
--surface-main-50           /* Semi-transparent main for overlays */
--surface-primary           /* Cards, panels, modals */
--surface-elevated          /* Inputs, buttons, raised elements */
--surface-hover             /* Interactive element hover state */
--surface-active            /* Pressed/selected state */
--surface-subtle            /* Secondary containers */
--surface-muted             /* Very subtle highlights */
--surface-gray-subtle       /* For pills, tags, badges */
```

**Design Tips:**

- Use 6-10% lightness steps between surface levels for clear hierarchy
- Dark themes: main (18-21%) → surface (25-30%) → elevated (35-40%)
- Light themes: main (95-96%) → surface (100%) → elevated (92-94%)
- Keep surfaces neutral (low chroma) for readability

##### ACCENT COLORS - PRIMARY

Main action color (typically blue, amber, or brand color):

```css
--accent-primary            /* Main CTA buttons */
--accent-primary-hover      /* Button hover state */
--accent-primary-active     /* Button active/pressed state */
--accent-primary-subtle     /* Light backgrounds, pills (20% opacity) */
--accent-primary-muted      /* Very light backgrounds (10% opacity) */
--accent-primary-border     /* Border color (30% opacity) */
--accent-primary-stats      /* Bright version for stats (400 level) */
--accent-primary-subtle-text /* Text on subtle backgrounds (300 level) */
```

##### ACCENT COLORS - SECONDARY

Alternative accent for variety (typically purple, orange, or complementary color):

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

##### STATUS COLORS

Semantic feedback colors:

```css
--status-success            /* Green - positive actions, completed */
--status-success-hover
--status-success-subtle     /* 20% opacity background */
--status-success-muted      /* 10% opacity background */
--status-success-text       /* 400 level for text */

--status-warning            /* Yellow/Amber - caution, attention */
--status-warning-hover
--status-warning-subtle
--status-warning-muted
--status-warning-text

--status-danger             /* Red - errors, destructive actions */
--status-danger-hover
--status-danger-subtle
--status-danger-muted
--status-danger-text
--status-danger-hover-text  /* Lighter for hover states */
--status-danger-bg-hover    /* Background hover color */

--status-info               /* Blue/Cyan - neutral information */
--status-info-hover
--status-info-subtle
--status-info-text
```

**Design Tips:**

- Success should always be green for recognition
- Danger should always be red for recognition
- Warning can match theme (amber for warm themes)
- Info can be theme-appropriate (cyan for warm themes, blue for cool)

##### TEXT COLORS

Content hierarchy colors:

```css
--text-primary              /* Main content, headings */
--text-secondary            /* Subheadings, descriptions */
--text-muted                /* Hints, captions */
--text-subtle               /* Placeholders, very de-emphasized */
--text-disabled             /* Non-interactive, inactive */

--text-on-accent            /* Text on solid accent backgrounds */
--text-on-accent-subtle     /* Text on subtle accent backgrounds */
```

**Design Tips:**

- Dark themes: primary=white, secondary=gray-300, muted=gray-400
- Light themes: primary=dark gray (20-25%), secondary=gray-600, muted=gray-500
- Ensure 4.5:1 contrast ratio minimum

##### BORDER COLORS

Container boundaries:

```css
--border-default            /* Standard borders */
--border-subtle             /* Lighter borders, dividers */
--border-muted              /* Very subtle borders */
--border-accent             /* Focus states, active borders */
--border-focus              /* Focus indicator color */
```

##### SHADOW COLORS

Elevation and depth:

```css
--shadow-color              /* Default shadow (neutral, medium opacity) */
--shadow-color-accent       /* Accent-tinted shadow for emphasis */
```

##### SKELETON COLORS

Loading state placeholders:

```css
--skeleton-base             /* Main skeleton background */
--skeleton-surface          /* Surface level skeleton */
--skeleton-elevated         /* Elevated skeleton */
--skeleton-muted            /* Muted skeleton */
```

**Design Tips:**

- Dark themes: Use surface colors with 30-60% opacity
- Light themes: Use gray tones or warm tints at 20-50% opacity
- Can match theme tint (e.g., warm yellow for solar theme)

##### COMPONENT SPECIFIC

Special colors for specific components:

```css
--toggle-thumb-off          /* Toggle switch thumb when OFF */
```

##### GRADIENT DEFINITIONS

Pre-defined gradients:

```css
--gradient-surface          /* Surface gradient (left to right) */
--gradient-surface-br       /* Surface gradient (bottom-right) */
--gradient-primary          /* Primary accent gradient */
--gradient-primary-br       /* Primary accent gradient (bottom-right) */
--gradient-secondary        /* Secondary accent gradient */
--gradient-secondary-br     /* Secondary accent gradient (bottom-right) */
--gradient-danger           /* Danger gradient */
--gradient-danger-br        /* Danger gradient (bottom-right) */
--gradient-danger-subtle    /* Subtle danger gradient */
```

**Gradient Format:**

```css
--gradient-surface: linear-gradient(to right, var(--surface-hover), var(--surface-subtle));
--gradient-surface-br: linear-gradient(
  to bottom right,
  oklch(27.8% 0.033 256.848 / 0.6),
  oklch(27.8% 0.033 256.848 / 0.3)
);
```

### 3. Utility Classes (`utilities.css`)

Tailwind-compatible classes that use semantic tokens. These are theme-agnostic and work with any theme.

#### Background Classes

- `.bg-main`, `.bg-surface`, `.bg-elevated`, `.bg-hover`, `.bg-subtle`, `.bg-muted`
- `.bg-accent`, `.bg-accent-subtle`, `.bg-accent-muted`, `.bg-accent-stats`
- `.bg-accent-secondary`, `.bg-accent-secondary-subtle`, `.bg-accent-secondary-muted`, `.bg-accent-secondary-stats`
- `.bg-success`, `.bg-success-subtle`, `.bg-success-muted`
- `.bg-warning`, `.bg-warning-subtle`, `.bg-warning-muted`
- `.bg-danger`, `.bg-danger-subtle`, `.bg-danger-muted`, `.bg-danger-bg-hover`
- `.bg-info`, `.bg-info-subtle`
- `.bg-skeleton-base`, `.bg-skeleton-surface`, `.bg-skeleton-elevated`, `.bg-skeleton-muted`
- `.bg-on-accent`

#### Text Classes

- `.text-primary`, `.text-secondary`, `.text-muted`, `.text-subtle`, `.text-disabled`
- `.text-on-accent`, `.text-on-accent-subtle`
- `.text-accent`, `.text-accent-hover`, `.text-accent-subtle`, `.text-accent-stats`
- `.text-accent-secondary`, `.text-accent-secondary-subtle`, `.text-accent-secondary-stats`
- `.text-success`, `.text-success-text`
- `.text-warning`, `.text-warning-text`
- `.text-danger`, `.text-danger-text`, `.text-danger-hover`
- `.text-info`, `.text-info-text`

#### Border Classes

- `.border-default`, `.border-subtle`, `.border-muted`, `.border-accent`
- `.border-accent-subtle`, `.border-accent-secondary-subtle`
- `.border-success`, `.border-success-subtle`
- `.border-warning`, `.border-warning-subtle`
- `.border-danger`, `.border-danger-subtle`
- `.border-info`, `.border-info-subtle`

#### Gradient Classes

- `.gradient-surface`, `.gradient-surface-br`
- `.gradient-primary`, `.gradient-primary-br`
- `.gradient-secondary`, `.gradient-secondary-br`

#### Hover Variants

All background, text, and border classes have hover variants: `hover:bg-hover`, `hover:text-accent`, `hover:border-accent`, etc.

## Usage

### In Vue Components

**Before (Tailwind default):**

```vue
<div class="bg-gray-800 border border-gray-700">
  <h2 class="text-white">Title</h2>
  <p class="text-gray-400">Description</p>
</div>
```

**After (Semantic):**

```vue
<div class="bg-surface border border-default">
  <h2 class="text-primary">Title</h2>
  <p class="text-muted">Description</p>
</div>
```

### Switching Themes

Themes are activated by importing the theme file in `index.css`. Only one theme should be active at a time.

```css
/* index.css */
@import './themes/colors.css';
@import './themes/theme-dark.css'; /* Active theme */
/* @import './themes/theme-solar.css'; */ /* Commented out */
@import './themes/utilities.css';
```

To switch themes, change which theme file is imported.

## Creating a New Theme

### Step-by-Step Guide

1. **Create a new file**: `theme-mytheme.css`

2. **Copy the template structure** from an existing theme (start with `theme-dark.css` or `theme-solar.css`)

3. **Define all required CSS variables** in `:root`

4. **Follow these design principles:**

#### For Dark Themes:

- Main background: 18-22% lightness
- Surface: 25-30% lightness (clearly lighter than main)
- Elevated: 35-40% lightness (clearly lighter than surface)
- Text primary: white or very light gray
- Text hierarchy: 15-20% lightness difference between levels
- Accents: 500-600 level for visibility

#### For Light Themes:

- Main background: 95-98% lightness (cream/white)
- Surface: 100% lightness (pure white cards)
- Elevated: 90-94% lightness (subtle lift)
- Text primary: 20-30% lightness (dark gray, not pure black)
- Text hierarchy: 10-15% lightness difference between levels
- Accents: 500-600 level for visibility

#### For High Contrast Themes:

- Double the lightness differences
- Use pure black/white for text
- Increase border contrast
- Ensure 7:1 contrast ratios minimum

5. **Test all components** - check:

   - Toggle switches (on/off states)
   - Buttons (primary, secondary, danger)
   - Cards and panels
   - Input fields
   - Text hierarchy
   - Skeleton loading states
   - Status indicators (success, warning, error)

6. **Add the theme to index.css**:
   ```css
   @import './themes/theme-mytheme.css';
   ```

### Example Theme Structure

```css
/* ==========================================================================
   Track Gainz - My Custom Theme
   Brief description of the theme's feel/purpose
   ========================================================================== */

:root {
  /* SURFACE COLORS */
  --surface-gray-subtle: oklch(55% 0.02 250 / 0.2);
  --surface-main: oklch(20% 0.02 250);
  --surface-primary: oklch(28% 0.025 250);
  --surface-elevated: oklch(36% 0.03 250);
  --surface-hover: oklch(32% 0.025 250 / 0.7);
  --surface-active: oklch(40% 0.03 250 / 0.9);
  --surface-subtle: oklch(28% 0.025 250 / 0.4);
  --surface-muted: oklch(55% 0.02 250 / 0.15);
  --surface-main-50: oklch(20% 0.02 250 / 0.5);

  /* ACCENT COLORS - PRIMARY */
  --accent-primary: var(--color-blue-500);
  --accent-primary-hover: var(--color-blue-600);
  --accent-primary-active: var(--color-blue-700);
  --accent-primary-subtle: oklch(62.3% 0.214 259.815 / 0.2);
  --accent-primary-muted: oklch(62.3% 0.214 259.815 / 0.1);
  --accent-primary-border: oklch(62.3% 0.214 259.815 / 0.3);
  --accent-primary-stats: var(--color-blue-400);
  --accent-primary-subtle-text: var(--color-blue-300);

  /* ACCENT COLORS - SECONDARY */
  --accent-secondary: var(--color-purple-500);
  --accent-secondary-hover: var(--color-purple-600);
  --accent-secondary-active: var(--color-purple-700);
  --accent-secondary-subtle: oklch(62.7% 0.265 303.9 / 0.2);
  --accent-secondary-muted: oklch(62.7% 0.265 303.9 / 0.1);
  --accent-secondary-border: oklch(62.7% 0.265 303.9 / 0.3);
  --accent-secondary-stats: var(--color-purple-400);
  --accent-secondary-subtle-text: var(--color-purple-300);

  /* STATUS COLORS */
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

  /* TEXT COLORS */
  --text-primary: var(--color-white);
  --text-secondary: var(--color-gray-300);
  --text-muted: var(--color-gray-400);
  --text-subtle: var(--color-gray-500);
  --text-disabled: var(--color-gray-600);
  --text-on-accent: var(--color-gray-900);
  --text-on-accent-subtle: var(--color-blue-100);

  /* BORDER COLORS */
  --border-default: var(--color-gray-600);
  --border-subtle: oklch(44.6% 0.03 256.802 / 0.6);
  --border-muted: oklch(21% 0.034 264.665 / 0.3);
  --border-accent: var(--accent-primary);
  --border-focus: var(--accent-primary);

  /* SKELETON COLORS */
  --skeleton-base: oklch(27.8% 0.033 256.848 / 0.6);
  --skeleton-surface: oklch(27.8% 0.033 256.848 / 0.3);
  --skeleton-elevated: oklch(37.3% 0.034 259.733 / 0.3);
  --skeleton-muted: oklch(55.1% 0.027 264.364 / 0.3);

  /* COMPONENT SPECIFIC */
  --toggle-thumb-off: var(--text-secondary);

  /* SHADOW COLORS */
  --shadow-color: oklch(0% 0 0 / 0.3);
  --shadow-color-accent: oklch(62.3% 0.214 259.815 / 0.2);

  /* GRADIENT DEFINITIONS */
  --gradient-surface: linear-gradient(to right, var(--surface-hover), var(--surface-subtle));
  --gradient-surface-br: linear-gradient(
    to bottom right,
    oklch(27.8% 0.033 256.848 / 0.6),
    oklch(27.8% 0.033 256.848 / 0.3)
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

## Color Psychology Guide

Choose accent colors based on the emotion you want to evoke:

| Color        | Emotion                      | Best For                    |
| ------------ | ---------------------------- | --------------------------- |
| Blue         | Trust, calm, professional    | Corporate, health, finance  |
| Green        | Growth, nature, success      | Eco, health, progress       |
| Amber/Orange | Energy, enthusiasm, warmth   | Fitness, creativity, action |
| Purple       | Luxury, creativity, wisdom   | Premium, artistic           |
| Red          | Urgency, passion, energy     | Alerts, CTAs, fitness       |
| Teal         | Balance, clarity, modern     | Tech, wellness              |
| Pink         | Playful, compassionate, warm | Lifestyle, community        |

## OKLCH Color Format

We use OKLCH for better color perception:

```css
oklch(lightness% chroma hue)
```

- **Lightness**: 0% (black) to 100% (white)
- **Chroma**: 0 (gray) to ~0.4 (vivid color)
- **Hue**: 0-360 degrees on color wheel
  - 0 = red
  - 60 = yellow
  - 120 = green
  - 180 = cyan
  - 240 = blue
  - 300 = purple
  - 360 = red

**Why OKLCH?**

- Perceptually uniform (same lightness = same perceived brightness)
- Better for accessibility
- Predictable color mixing
- Future-proof standard

## Troubleshooting

### Colors look wrong

- Check that `colors.css` is imported before theme files
- Verify OKLCH values are valid (lightness 0-100%, chroma 0-0.4, hue 0-360)

### Text not visible

- Check contrast ratios (should be 4.5:1 minimum)
- Ensure `--text-primary` contrasts with `--surface-main`
- Verify `--text-on-accent` contrasts with `--accent-primary`

### Toggle thumb not visible

- Check `--toggle-thumb-off` is defined
- Ensure it contrasts with `--surface-primary` (toggle background when off)

### Skeleton not visible

- Check opacity values (0.1-0.6 range recommended)
- Ensure skeleton colors contrast with surface colors

## Examples in Repository

- `theme-dark.css` - Dark theme with blue/purple accents (default)
- `theme-solar.css` - Light theme with amber/orange accents

Study these files as reference implementations.
