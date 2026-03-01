# Refactoring Knowledge Base

Lessons learned from refactoring TrainingPlansView, AppHeader, BottomNavigator, MainLayout, and TrainingPlanCard.

---

## Color System Architecture

### Two-Tier Accent System

We use a two-tier system for accent colors:

| Tier          | Usage                            | Blue       | Purple       |
| ------------- | -------------------------------- | ---------- | ------------ |
| **500 Level** | Buttons, primary actions         | `blue-500` | `purple-500` |
| **400 Level** | Stats, icons, secondary elements | `blue-400` | `purple-400` |

**CSS Variables:**

- `--accent-primary`: blue-500 (buttons)
- `--accent-primary-stats`: blue-400 (stats, icons)
- `--accent-secondary`: purple-500 (buttons)
- `--accent-secondary-stats`: purple-400 (stats, icons)

### Text Colors

| Class            | Value    | Usage                    |
| ---------------- | -------- | ------------------------ |
| `text-primary`   | white    | Headings, important text |
| `text-secondary` | gray-300 | Body text                |
| `text-muted`     | gray-400 | Descriptions, subtitles  |
| `text-subtle`    | gray-500 | Labels, hints            |

### Background Colors

| Class         | Value       | Usage                   |
| ------------- | ----------- | ----------------------- |
| `bg-main`     | gray-900    | App background          |
| `bg-surface`  | gray-800    | Cards, panels           |
| `bg-elevated` | gray-700    | Inputs, raised elements |
| `bg-hover`    | gray-800/70 | Hover states            |
| `bg-subtle`   | gray-800/30 | Secondary containers    |

---

## Button System

### Variants

**Primary** (`variant="primary"`):

- Background: 500 level color
- Text: white (`text-on-accent`)
- Use for: Main actions, CTAs

**Secondary** (`variant="secondary"`):

- Background: 500 level at 10% opacity (muted)
- Text: 400 level color
- Border: subtle accent color
- Use for: Secondary actions

**Ghost** (`variant="ghost"`):

- Background: transparent
- Text: 500 level color
- Use for: Tertiary actions, links

### Intents

| Intent    | Primary | Secondary | Ghost  |
| --------- | ------- | --------- | ------ |
| `default` | Blue    | Blue      | Blue   |
| `danger`  | Red     | Red       | Red    |
| `success` | Green   | Green     | Green  |
| `warning` | Yellow  | Yellow    | Yellow |
| `info`    | Cyan    | Cyan      | Cyan   |
| `neutral` | Gray    | Gray      | Gray   |

**Neutral Intent** (special):

- Primary: `bg-surface text-secondary border-default`
- Secondary: `bg-surface text-muted border-subtle`
- Ghost: `text-muted hover:text-secondary hover:bg-hover`
- Use for: Cancel buttons, neutral actions

### Examples

```vue
<!-- Primary action -->
<AppButton variant="primary" intent="default">Save</AppButton>

<!-- Secondary action -->
<AppButton variant="secondary" intent="default">Edit</AppButton>

<!-- Danger action -->
<AppButton variant="primary" intent="danger">Delete</AppButton>

<!-- Cancel/Neutral -->
<AppButton variant="secondary" intent="neutral">Cancel</AppButton>
```

---

## Component Patterns

### AppHeader

```vue
<header class="gradient-surface-br backdrop-blur-md text-primary border-b border-muted"></header>
```

### TrainingPlanCard

```vue
<div class="gradient-surface-br border border-muted hover:border-subtle">
  <!-- Title -->
  <h3 class="text-primary">

  <!-- Description -->
  <p class="text-muted"> <!-- gray-400 -->

  <!-- Stats (400 colors) -->
  <div>
    <div class="bg-accent-secondary-stats"> <!-- Dot -->
    <span class="text-accent-secondary-stats"> <!-- Number -->
    <span class="text-subtle"> <!-- Label -->
  </div>

  <!-- Progress bar (400 color) -->
  <div class="bg-elevated">
    <div class="bg-accent-stats">
```

### BottomNavigator

```vue
<router-link
  :class="isActive ? 'bg-accent-muted' : 'text-muted hover:text-secondary hover:bg-surface'"
></router-link>
```

---

## Key Learnings

### 1. Stats vs Buttons Color Distinction

**Stats, icons, dots** use 400 level (brighter):

- `text-accent-stats` (blue-400)
- `text-accent-secondary-stats` (purple-400)
- `bg-accent-stats` (blue-400)

**Buttons** use 500 level (darker):

- `bg-accent` (blue-500)
- `text-accent` (blue-500 for text buttons)

### 2. Text Hierarchy

1. **Primary** (`text-primary`): White - most important
2. **Secondary** (`text-secondary`): gray-300 - body text
3. **Muted** (`text-muted`): gray-400 - descriptions
4. **Subtle** (`text-subtle`): gray-500 - labels

### 3. Border Hierarchy

1. **Muted** (`border-muted`): 30% opacity - very subtle
2. **Subtle** (`border-subtle`): 50-60% opacity - subtle
3. **Default** (`border-default`): 100% gray-600 - standard
4. **Accent** (`border-accent`): Full accent color - active states

### 4. Input Styling

```vue
<input
  class="
  bg-surface          <!-- Not bg-main -->
  border-default      <!-- Visible border -->
  text-primary        <!-- White text -->
  placeholder:text-muted
  focus:border-accent <!-- Blue on focus --
"
/>
```

### 5. Edit Mode Styling

```vue
<!-- Card in edit mode -->
<div
  class="
  border-default      <!-- Gray border, not accent --
  <!-- Keep gradient background --
"
></div>
```

---

## Common Issues & Solutions

### Issue 1: Vuetify conflicts

**Problem**: Vuetify's `.text-primary` overrides our colors
**Solution**: Our utilities use `!important` and are wrapped in `body { }` for higher specificity

### Issue 2: Button classes not merging

**Problem**: `class="w-full mt-6"` on AppButton doesn't work
**Solution**: Manually merge `$attrs.class` in computed property

### Issue 3: Colors not matching design

**Problem**: Using 400 for buttons or 500 for stats
**Solution**:

- Buttons = 500 level
- Stats/icons = 400 level

### Issue 4: Border too bright/subtle

**Problem**: Border color doesn't match design
**Solution**:

- Cards: `border-muted` (30% opacity)
- Inputs: `border-default` (full gray-600)
- Active: `border-accent` (full color)

---

## Migration Checklist

- [ ] Identify if element is a button or stat/icon
- [ ] Buttons: use 500 level colors
- [ ] Stats/icons: use 400 level colors (`*-stats`)
- [ ] Text: follow hierarchy (primary > secondary > muted > subtle)
- [ ] Backgrounds: use semantic names (main, surface, elevated, hover, subtle)
- [ ] Borders: choose appropriate subtlety level
- [ ] Buttons: use AppButton with correct variant and intent
- [ ] Test hover effects
- [ ] Verify no Vuetify conflicts

---

Last Updated: 2026-02-27
