# Track Gainz Theme Migration Progress

## Project Overview

Migrating from default Tailwind colors to a custom semantic theme system with OKLCH color format.

---

## ✅ Completed

### 1. Theme System Architecture

- **Location**: `src/assets/themes/`
- **Files**:
  - `colors.css` - Base OKLCH color definitions
  - `theme-dark.css` - Dark theme (default) semantic tokens
  - `utilities.css` - Semantic utility classes with !important
  - `index.css` - Main entry point
  - `migration-guide.css` - Reference for old → new class mappings

### 2. Color Palette (OKLCH)

```
Primary Accent:    blue-400  (oklch(70.7% 0.165 254.624))
Secondary Accent:  purple-400 (oklch(71.4% 0.203 305.504))

Surface Colors:
- Main:     gray-900
- Surface:  gray-800
- Elevated: gray-700
- Hover:    gray-800/70
- Subtle:   gray-800/30
- Muted:    gray-800/15

Text Colors:
- Primary:   white
- Secondary: gray-300
- Muted:     gray-400
- Subtle:    gray-500
- Disabled:  gray-600
```

### 3. Components Migrated

#### AppButton.vue

- New API: `variant` ('primary' | 'secondary' | 'ghost') + `intent` ('default' | 'danger' | 'success' | 'warning' | 'info')
- Removed old `color` prop
- Added `cursor-pointer`
- Text size: `text-sm`
- Spacing: `px-4 py-2` (standard), `p-2` (icon-only)

#### AppCard.vue

- Uses semantic classes: `bg-surface`, `border-default`, `hover:bg-hover`

#### AppHeader.vue

- Gradient: `gradient-surface-br` (gray-800/60 to gray-800/30)
- Subtitle: `text-muted` (gray-400)
- Back button: `text-muted hover:text-primary hover:bg-hover`

#### BottomNavigator.vue

- Background: `bg-main`
- Active state: `bg-accent-muted text-accent`
- Inactive: `text-muted hover:text-secondary hover:bg-surface`

#### MainLayout.vue

- Background: `bg-main`

#### TrainingPlanCard.vue

- Gradient: `gradient-surface-br`
- Border: `border-muted` (subtle)
- Description: `text-muted` (gray-400)
- Stats labels (days/exercises): `text-subtle` (gray-500)
- Stats numbers: `text-accent-secondary` (purple-400), `text-accent` (blue-400)
- Edit buttons: Uses AppButton component

#### TrainingPlansView.vue

- Uses semantic classes throughout
- Updated style section for draggable items

#### DayPill.vue & DaysNavigation.vue

- Uses new AppButton API
- Uses semantic color classes

### 4. Technical Solutions Applied

#### Vuetify Conflict Resolution

- Wrapped all utilities in `body { }` for higher specificity
- Added `!important` to all utility classes
- This overrides Vuetify's `.text-primary` and other classes

#### Hover Utilities

- Added comprehensive hover utilities:
  - `.hover:bg-accent:hover`, `.hover:bg-accent-hover:hover`
  - `.hover:text-primary:hover`, `.hover:text-accent:hover`
  - `.hover:border-accent:hover`, etc.
- All with `!important` for specificity

#### Gradient Fix

- Surface gradient uses exact gray-800 values:
  - From: `oklch(27.8% 0.033 256.848 / 0.6)` (gray-800/60)
  - To: `oklch(27.8% 0.033 256.848 / 0.3)` (gray-800/30)

---

## 🎯 Design Preferences Learned

### Color Usage Patterns

1. **Primary actions**: blue-400 (buttons, links, active states)
2. **Secondary actions**: purple-400 (management, edit modes)
3. **Success**: green-500
4. **Warning**: yellow-500
5. **Danger**: red-600
6. **Info**: cyan-600

### Text Hierarchy

1. **Primary text** (headings, important): `text-primary` (white)
2. **Secondary text** (body): `text-secondary` (gray-300)
3. **Muted text** (descriptions, subtitles): `text-muted` (gray-400)
4. **Subtle text** (labels, hints): `text-subtle` (gray-500)
5. **Disabled**: `text-disabled` (gray-600)

### Surface Hierarchy

1. **Main background**: `bg-main` (gray-900)
2. **Cards/panels**: `bg-surface` (gray-800)
3. **Inputs/buttons**: `bg-elevated` (gray-700)
4. **Hover state**: `bg-hover` (gray-800/70)
5. **Subtle background**: `bg-subtle` (gray-800/30)

### Border Usage

1. **Default borders**: `border-default` (gray-600)
2. **Subtle borders**: `border-subtle` (gray-600/50)
3. **Muted borders**: `border-muted` (gray-600/30)
4. **Accent borders**: `border-accent` (blue-400)

### Component Patterns

- Cards: Gradient surface + subtle border + hover effect
- Buttons: No border for primary, border for secondary
- Navigation: Muted inactive, accent active
- Stats: Accent color for numbers, subtle for labels

---

## 📋 Migration Checklist

### Base Components

- [x] AppButton
- [x] AppCard
- [x] AppHeader
- [x] BottomNavigator
- [x] MainLayout

### Domain Components

- [x] TrainingPlanCard (now uses AppInput for editing)
- [x] ManageExerciseDaysForm (now uses AppInput for day names)
- [x] TrainingPlansView
- [x] DayPill
- [x] DaysNavigation

### UI Interaction Components

- [x] ReorderHeader
- [x] Modal
- [x] PopupMenu
- [x] PopupItem
- [x] PopupDivider
- [x] Pagination

### UI Feedback Components

- [x] EmptyState
- [x] FlashMessage

### UI Form Components

- [x] FormLabel
- [x] FormError
- [x] FormGroup

### UI Base Components

- [x] AppInput
- [x] AppTextarea

### Views

- [x] TrainingPlansView
- [x] TrainingPlanDetailView
- [x] LibraryView
- [x] ProfileView
- [x] LogsView
- [x] ManageExerciseFormView
- [x] ExerciseTemplateView

---

## 🔧 Utility Classes Reference

### Background

- `bg-main`, `bg-surface`, `bg-elevated`
- `bg-hover`, `bg-active`, `bg-subtle`, `bg-muted`
- `bg-accent`, `bg-accent-hover`, `bg-accent-subtle`, `bg-accent-muted`
- `bg-accent-secondary`, `bg-accent-secondary-hover`, etc.
- `bg-success`, `bg-warning`, `bg-danger`, `bg-info` (+ hover/subtle/muted variants)

### Text

- `text-primary`, `text-secondary`, `text-muted`, `text-subtle`, `text-disabled`
- `text-accent`, `text-accent-hover`, `text-accent-secondary`
- `text-success`, `text-warning`, `text-danger`, `text-info`
- `text-on-accent`, `text-on-accent-subtle`

### Border

- `border-default`, `border-subtle`, `border-muted`, `border-accent`
- `border-success`, `border-warning`, `border-danger`, `border-info`

### Gradient

- `gradient-surface`, `gradient-surface-br`
- `gradient-primary`, `gradient-primary-br`
- `gradient-secondary`, `gradient-secondary-br`
- `gradient-danger`, `gradient-danger-br`, `gradient-danger-subtle`

### Hover

- All background colors have `.hover:bg-*` variants
- All text colors have `.hover:text-*` variants
- All border colors have `.hover:border-*` variants

---

## 📝 Notes

1. **Always use semantic classes** - Never use raw Tailwind colors like `bg-gray-800` or `text-blue-500`
2. **Text hierarchy matters** - Use the right text level for the content importance
3. **Borders should be subtle** - Most borders use `border-subtle` or `border-muted`
4. **Hover effects** - All interactive elements should have hover states
5. **Vuetify conflicts** - Our utilities use `!important` and body wrapper to override Vuetify

---

## 🚀 Next Steps

1. Continue migrating remaining components
2. Add more theme variants (light, high-contrast) when dark theme is complete
3. Create theme switcher component
4. Document component patterns for future development

---

Last Updated: 2026-02-27 (Batch 3 - All Views Complete)
