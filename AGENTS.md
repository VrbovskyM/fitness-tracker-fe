# AGENTS.md

Coding agent instructions for the Track Gainz fitness tracker Vue.js application.

## Build/Lint/Test Commands

```bash
# Development
npm run dev              # Start dev server (auto-injects version)

# Build
npm run build            # Production build with type-check

# Linting & Formatting
npm run lint             # Run ESLint with auto-fix
npm run format           # Format with Prettier (src/ directory)
npm run type-check       # TypeScript type checking (vue-tsc)

# Testing
npm run test             # Run all tests (watch mode)
npm run test:run         # Run all tests once (CI mode)
npm run test:watch       # Watch mode
npm run test:ui          # Vitest UI
npm run test:coverage    # Run with coverage report

# Run a single test file
npx vitest run test/components/trainingPlan/TrainingPlanCard.test.ts

# Run tests matching a pattern
npx vitest run -t "should display training plan"
```

## Application Overview

Track Gainz is a **progressive web app (PWA)** with a **local-first approach** for fitness tracking. It can optionally sync with a backend server when the user creates an account. The app manages training plans and tracks workout progress entirely offline using IndexedDB.

### Core User Functionality

- Create and manage **training plans** (name, description)
- Organize **exercise days** within each training plan
- Add and manage **exercises** within each exercise day
- Track progress with multiple **sets/progress tracks** per exercise (weight, reps, notes)
- **Reorder** training plans, exercise days, exercises, and progress tracks via drag-and-drop
- View **progress history** and charts for each exercise
- Select exercises from a **predefined database** (1500+ exercises) or create **custom exercises**
- Browse **exercise library** with filtering by muscles, equipment, body parts

### Key Domain Concepts

#### ExerciseTemplate vs Exercise

- **ExerciseTemplate**: A reusable exercise definition containing metadata (image/GIF, name, body parts, equipment, target muscles, secondary muscles, instructions, `isCustom` flag). Templates are either **system-provided** (seeded from JSON, `isCustom: false`) or **user-created** (`isCustom: true`). Users can create custom templates with all fields including muscles, equipment, body parts, and instructions.

- **Exercise**: An instance of an exercise placed by the user into a training plan under an exercise day. Every Exercise **must be linked** to an ExerciseTemplate; it cannot exist without one. Exercises are **1:1 with ExerciseDay** - to use the same exercise in multiple places, you must create a **hard copy** (see Copy Modes below).

#### Progress Tracking

- **ProgressTrack**: Represents a "set" definition (e.g., "Set 1", "Warm-up", "Drop Set"). Each exercise can have multiple tracks with drag-and-drop ordering.
- **ProgressData**: Historical entries for each track. When a user logs weight/reps, a **NEW entry is always created** (never updates existing), preserving full history over time.
- History can be viewed as a table or graph (using vue-chartjs) showing weight/volume progression.

#### Exercise Copy Modes

When selecting an existing exercise from the Library to reuse:

- **Deep Copy (default)**: Creates a completely independent exercise. Copies all ProgressTracks AND all historical ProgressData. Changes to the copy don't affect the original.
- **Shallow Copy (planned)**: Would keep exercises linked with shared progress tracking. Not yet implemented.

#### Exercise Name Customization

If a user edits an exercise's name during creation/assignment (making it different from the linked template), the app **automatically creates a new custom ExerciseTemplate** with the edited name. The exercise then links to this new template instead of the original.

### Data Model Hierarchy

```
TrainingPlan
└── ExerciseDay[] (days within a training plan)
    └── Exercise[] (exercises within a day, 1:1 relationship)
        ├── ExerciseTemplate (linked, shared across exercises)
        └── ProgressTrack[] (sets for tracking, e.g., "Set 1", "Warm-up")
            └── ProgressData[] (historical entries: weight, reps, date - APPEND ONLY)

Reference Data (for filtering):
├── ExerciseTemplate[] (predefined system + user-created custom)
├── Muscle[] (muscle names)
├── BodyPart[] (body part categories)
└── Equipment[] (equipment types)
```

Each entity has an `order` property for drag-and-drop reordering functionality.

### Main User Flows

#### 1. Training Plan Management

- Create/Edit/Delete training plans from `TrainingPlansView`
- Manage exercise days via `ManageExerciseDaysForm` modal
- Reorder plans and days via drag-and-drop

#### 2. Exercise Creation & Assignment

- Entry points: "Add Exercise" button in plan view, or "+" FAB in Library
- Select ExerciseTemplate from library modal
- (If selecting existing Exercise) Choose copy mode and create hard copy with history
- Assign to Training Plan + Exercise Day (1:1 relationship)
- Customize name (creates new template if different)
- Add ProgressTracks (sets) with drag-and-drop reordering

#### 3. Active Workout (Logging Progress)

- Navigate days via horizontal pills in `TrainingPlanDetailView`
- Expand exercise to see sets
- Enter weight/reps → Creates new ProgressData entry (history preserved)
- After all sets logged → Exercise auto-collapses
- View history via history icon on each track

#### 4. Library Browsing (`LibraryView`)

- **Templates Tab**: Browse all exercise templates with filtering by muscles, equipment, body parts, and search. Create custom templates.
- **Workouts Tab**: Browse existing Exercise instances with filterable assignment status (all/assigned/unassigned). Edit/delete or copy to training plan.

### Core Data Models

```typescript
class TrainingPlan {
  id: number
  name: string
  note?: string
  order: number
  exerciseDays?: ExerciseDay[]
}

class ExerciseDay {
  id: number
  trainingPlanId: number
  name: string
  order: number
  exercises?: Exercise[]
}

class ExerciseTemplate {
  id: number
  exerciseTemplateId?: string // External API ID (for future sync)
  name: string
  gifUrl?: string // Image/GIF (base64 for custom)
  targetMuscles?: string[] // Primary muscles worked
  secondaryMuscles?: string[] // Secondary muscles
  bodyParts?: string[] // Body part categories
  equipments?: string[] // Required equipment
  instructions?: string // How to perform
  user?: User // Owner (if custom)
  isCustom: boolean // false = system, true = user-created
}

class Exercise {
  id: number
  userId?: number
  exerciseTemplateId: number // Required link to template
  exerciseDayId?: number // 1:1 with day (null = unassigned)
  order: number
  note?: string
  color?: string // Visual organization color
  exerciseTemplate?: ExerciseTemplate
  progressTracks?: ProgressTrack[]
}

class ProgressTrack {
  id: number
  exerciseId?: number
  name: string // e.g., "Set 1", "Warm-up"
  order: number
  progressData?: ProgressData[]
}

class ProgressData {
  id: number
  progressTrackId: number
  weight: number
  reps: number
  note?: string
  createdAt: Date
  updatedAt: Date
}

// Reference data (for filtering only)
class Muscle {
  id: number
  name: string
}
class BodyPart {
  id: number
  name: string
}
class Equipment {
  id: number
  name: string
}
```

### Current Limitations / Future Plans

- **User Management**: `ProfileView` shows "Coming Soon" - profile customization and cloud sync planned
- **Cloud Sync**: API infrastructure exists but sync is not implemented - app is fully offline
- **Workout Sessions**: No explicit session model (start/finish workout) - may be added later
- **Shallow Copy**: Only deep copy is implemented; shallow copy (linked exercises) is planned

## Project Architecture

- **Framework**: Vue 3 + TypeScript + Vite
- **UI**: Vuetify 3 + Tailwind CSS 4
- **State**: Pinia with persisted state plugin
- **Database**: Dexie.js (IndexedDB wrapper) for offline-first storage
- **i18n**: vue-i18n for internationalization
- **PWA**: vite-plugin-pwa for progressive web app support
- **Testing**: Vitest + @vue/test-utils + happy-dom (with fake-indexeddb)

## Directory Structure

```
src/
├── api/              # API layer (external services, e.g., ApiLogs.ts)
├── assets/           # Static assets (main.css)
├── components/
│   ├── ui/           # Reusable UI components
│   │   ├── base/     # Base components (AppButton, AppCard, AppInput, etc.)
│   │   ├── form/     # Form components (FormGroup, FormLabel, FormError, etc.)
│   │   ├── feedback/ # Feedback components (FlashMessage, LoadingSpinner, EmptyState)
│   │   ├── interaction/ # Interaction components (Modal, PopupMenu, Pagination)
│   │   └── skeletons/ # Skeleton loading states
│   ├── domain/       # Domain-specific components (training-plan, exercise, etc.)
│   └── icons/        # SVG icon components
├── composables/
│   ├── domain/       # Domain-specific composables (useExercise, useTrainingPlan, etc.)
│   └── *.ts          # Generic composables (useTheme, useClickOutside)
├── config/           # App configuration (theme.ts)
├── db/               # Dexie database setup
│   ├── dexie.ts      # Database class and table definitions
│   ├── populateDexie.ts # Initial data seeding
│   └── data/         # Data loading utilities
├── locales/          # i18n translation files
├── models/           # TypeScript interfaces and model classes
├── repositories/     # Data access layer
│   └── dexie/        # Dexie-specific repository implementations
├── router/           # Vue Router configuration
├── services/         # Business logic services
├── stores/           # Pinia stores (flashStore, modalStore, etc.)
├── types/            # Shared TypeScript types
└── utils/            # Utility functions (handleAsync, logger, errorHandlers)

test/
├── components/       # Component tests (mirrors src/components structure)
├── database/         # Database integration tests
├── mocks/            # Test mocks and fixtures
├── setup.ts          # Test environment setup
└── utils/            # Test utilities (db-utils, test-utils)
```

## Code Style Guidelines

### Imports

```typescript
// Use @ alias for src imports
import { ExerciseService } from '@/services/ExerciseService'
import type { Exercise } from '@/models/ExerciseModel'

// Node imports first, then external, then internal
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
import { ref, computed } from 'vue'
import { useFlashStore } from '@/stores/flashStore'
```

### Formatting (Prettier)

- **Semicolons**: No semicolons
- **Quotes**: Single quotes
- **Print width**: 100 characters
- **Indentation**: 2 spaces

### TypeScript Conventions

```typescript
// Use `type` for imports that are types only
import type { Exercise } from '@/models/ExerciseModel'

// Interface naming: IPrefix for plain interfaces, PascalCase for model classes
export interface IExercise {
  id: number
  userId?: number
  exerciseTemplateId: number
  order: number
  note?: string
}

export class Exercise implements IExercise {
  id: number
  userId?: number
  exerciseTemplateId: number
  order: number
  note?: string

  // Model methods...
  formatDate(date: Date | null): string { ... }
}

// Use explicit return types for functions
export async function handleAsync<T>(
  action: () => Promise<T>,
  options: { ... }
): Promise<T | undefined>

// Props with defaults using withDefaults
const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  color: 'blue',
  disabled: false,
})

// Typed emits with tuple syntax
const emit = defineEmits<{
  click: [event: Event]
  'update:modelValue': [value: string]
}>()
```

### Vue Component Conventions

All Vue components must follow this standardized script structure with clear section headers:

```vue
<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { computed, ref, watch, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useTheme } from '@/composables/useTheme'
import { useModalStore } from '@/stores/modalStore'
import AppButton from '@/components/ui/base/AppButton.vue'

// ======================
// COMPONENT OPTIONS
// ======================
defineOptions({
  inheritAttrs: false,
})

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  variant?: 'primary' | 'secondary'
  disabled?: boolean
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
})

// ======================
// EMITS
// ======================
const emit = defineEmits<{
  click: [event: Event]
}>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const router = useRouter()
const route = useRoute()
const modalStore = useModalStore()
const { getPrimaryButtonColors } = useTheme()

// ======================
// PROVIDE / INJECT
// ======================
const injectedData = inject('key', defaultValue)

// ======================
// REACTIVE STATE
// ======================
const isLoading = ref(false)
const isReorderMode = ref(false)
const items = ref<Item[]>([])

// ======================
// COMPUTED
// ======================
const buttonClasses = computed(() => {
  const base = 'font-medium rounded-md'
  return props.disabled ? `${base} opacity-50` : base
})

// ======================
// METHODS
// ======================
const handleClick = (event: Event) => {
  if (props.disabled) return
  emit('click', event)
}

// ======================
// WATCHERS
// ======================
watch(
  () => route.params.id,
  async (newId) => {
    await loadData(newId)
  },
  { immediate: true },
)

// ======================
// LIFECYCLE HOOKS
// ======================
onMounted(async () => {
  await loadData()
})
</script>

<template>
  <!-- Template content -->
</template>

<style scoped>
/* Component-specific styles */
</style>
```

#### Section Ordering Rules

1. **IMPORTS** - All imports together, no grouping or comments
2. **COMPONENT OPTIONS** - `defineOptions` if needed
3. **TYPES & INTERFACES** - Local type definitions
4. **PROPS** - `defineProps` with `withDefaults` if needed
5. **EMITS** - `defineEmits` definitions
6. **COMPOSABLES & SERVICES** - Store instances, service instances, composable calls
7. **PROVIDE / INJECT** - If the component uses provide/inject
8. **REACTIVE STATE** - All `ref`, `reactive` declarations
9. **COMPUTED** - All `computed` properties
10. **METHODS** - All functions/methods
11. **WATCHERS** - All `watch` calls
12. **LIFECYCLE HOOKS** - `onMounted`, `onUnmounted`, etc.

#### Important Rules

- **Never skip sections** - Include all relevant sections even if some are empty
- **Order matters** - Follow the exact order above
- **Use exact section headers** - Copy the comment format exactly: `// ======================`
- **Simple components** - For very simple components with only props/emits, you can omit unused sections

### Service Layer Pattern

Services handle business logic, validation, and coordinate repositories:

```typescript
export class ExerciseService {
  private repository = ServiceContainer.getExerciseRepository()

  async get(id: string | number): Promise<Exercise | undefined> {
    if (!id) {
      throw new Error('Invalid exercise ID')
    }
    return await this.repository.get(id)
  }

  async getAll(): Promise<Exercise[]> {
    return await this.repository.getAll()
  }

  async add(data: Partial<Exercise>): Promise<string | number | undefined> {
    this.validateInput(data)
    return await this.repository.add(data)
  }

  async update(data: Partial<Exercise>): Promise<number> {
    this.validateInput(data)
    return await this.repository.update(data)
  }

  async delete(id: string | number): Promise<boolean> {
    return await this.repository.delete(id)
  }

  validateInput(data: any): boolean {
    if (!data) {
      throw new Error('Input data is required')
    }
    if (!data.order || data.order < 0) {
      throw new Error('order must be a positive number')
    }
    return true
  }
}
```

### Repository Pattern

Repositories handle direct database operations with Dexie:

```typescript
export class DexieExerciseRepository {
  async add(item: Exercise): Promise<string | number | undefined> {
    return await db.transaction('rw', db.exercises, async () => {
      const { exerciseTemplate, progressTracks, ...dbItem } = item
      return await db.exercises.add(dbItem)
    })
  }

  async get(id: string | number): Promise<Exercise | undefined> {
    const exercise = await db.exercises.get(Number(id))
    if (!exercise) return undefined

    // Attach related entities
    exercise.exerciseTemplate = await this.getExerciseTemplate(exercise.exerciseTemplateId)
    exercise.progressTracks = await this.getProgressTracks(exercise.id)
    return exercise
  }

  async delete(id: string | number): Promise<boolean> {
    return await db.transaction('rw', [db.exercises, db.progressTracks], async () => {
      await db.exercises.delete(Number(id))
      await this.deleteRelatedProgressTracks(Number(id))
      return true
    })
  }
}
```

### Composables Pattern

Use composables for reusable component logic with `handleAsync` for error handling:

```typescript
import type { Exercise } from '@/models/ExerciseModel'
import { ExerciseService } from '@/services/ExerciseService'
import { handleAsync } from '@/utils/handleAsync'
import type { AsyncOperationMessages } from '@/types'

export function useExercise() {
  const exerciseService = new ExerciseService()

  const deleteExercise = async (
    exercise: Exercise,
    onSuccess?: () => void,
    messages?: AsyncOperationMessages,
  ): Promise<void> => {
    await handleAsync(
      async () => {
        await exerciseService.delete(exercise.id)
        onSuccess?.()
      },
      {
        errorMessage: messages?.errorMessage ?? 'Failed to delete exercise',
        successMessage: messages?.successMessage ?? 'Exercise deleted successfully',
      },
    )
  }

  const createExercise = async (
    exercise: Partial<Exercise>,
    onSuccess?: () => void,
    messages?: AsyncOperationMessages,
  ): Promise<void> => {
    await handleAsync(
      async () => {
        const result = await exerciseService.add(exercise)
        if (!result) {
          throw new Error('Failed to create exercise')
        }
        onSuccess?.()
      },
      {
        errorMessage: messages?.errorMessage ?? 'Failed to create exercise',
        successMessage: messages?.successMessage ?? 'Exercise created successfully',
      },
    )
  }

  return { deleteExercise, createExercise }
}
```

### Error Handling

Always use `handleAsync` for consistent error handling and user feedback:

```typescript
import { handleAsync } from '@/utils/handleAsync'

// In a component or composable
const isLoading = ref(false)

await handleAsync(
  async () => {
    await someAsyncOperation()
  },
  {
    isLoading, // Optional: automatically manages loading state
    successMessage: 'Operation succeeded',
    errorMessage: 'Operation failed',
    onError: (err) => {
      // Optional: custom error handling
      console.error('Custom error handler:', err)
    },
  },
)
```

### Pinia Store Pattern

```typescript
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useFlashStore = defineStore('flash', () => {
  // State
  const messages = ref<FlashMessage[]>([])

  // Actions
  const addMessage = (message: Omit<FlashMessage, 'id'>) => {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9)
    messages.value.push({ id, duration: 5000, ...message })

    if (message.duration !== 0) {
      setTimeout(() => removeMessage(id), message.duration ?? 5000)
    }
  }

  const removeMessage = (id: string) => {
    const index = messages.value.findIndex((msg) => msg.id === id)
    if (index > -1) messages.value.splice(index, 1)
  }

  // Convenience methods
  const success = (message: string, title?: string) => {
    addMessage({ type: 'success', message, title })
  }

  const error = (message: string, title?: string) => {
    addMessage({ type: 'error', message, title })
  }

  return { messages, addMessage, removeMessage, success, error }
})
```

### Modal Pattern

The app uses a centralized modal management system with `useModalStore()` and the `Modal` component.

#### Modal Component

The `Modal` component wraps content and manages visibility via the modal store:

```vue
<template>
  <Modal modal-id="unique-modal-id" modal-class="w-full max-w-md mx-4">
    <div class="space-y-6">
      <h2 class="text-xl font-semibold text-white mb-2">Modal Title</h2>
      <!-- Modal content here -->
    </div>
  </Modal>
</template>

<script setup lang="ts">
import Modal from '@/components/ui/interaction/Modal.vue'
import { useModalStore } from '@/stores/modalStore'

const modalStore = useModalStore()
</script>
```

#### Modal Props

| Prop                   | Type    | Required | Description                                          |
| ---------------------- | ------- | -------- | ---------------------------------------------------- |
| `modalId`              | string  | Yes      | Unique identifier for the modal                      |
| `modalClass`           | string  | No       | Additional CSS classes for the modal container       |
| `isView`               | boolean | No       | If true, uses `bg-gray-900` instead of `bg-gray-800` |
| `closeButtonAriaLabel` | string  | No       | Aria label for the close button                      |
| `title`                | string  | No       | Optional title (not displayed, for accessibility)    |

#### Modal Store Usage

```typescript
import { useModalStore } from '@/stores/modalStore'

const modalStore = useModalStore()

// Open a modal by ID
modalStore.open('create-training-plan')

// Close a modal by ID
modalStore.close('create-training-plan')

// Check if a modal is open
const isOpen = modalStore.isOpen('create-training-plan')

// Close all open modals
modalStore.closeAll()

// Check if any modals are open
const hasOpenModals = modalStore.hasOpenModals()
```

### Testing Conventions

```typescript
import { describe, it, expect, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { waitForAsync, resetDatabase } from '../../utils/test-utils'

describe('ComponentName', () => {
  beforeEach(async () => {
    // Create fresh Pinia instance for each test
    const pinia = createPinia()
    setActivePinia(pinia)

    // Reset database for clean state
    await resetDatabase()
  })

  describe('Feature Area', () => {
    it('should do something specific', async () => {
      const wrapper = mount(Component, {
        props: { ... },
        global: {
          stubs: {
            ChildComponent: true,
            'router-link': true
          }
        }
      })

      await flushPromises()
      await waitForAsync()

      expect(wrapper.text()).toContain('expected text')
    })
  })
})
```

### Database Operations (Dexie)

```typescript
// Database schema is defined in src/db/dexie.ts
export class TrackGainzDB extends Dexie {
  users!: EntityTable<User, 'id'>
  trainingPlans!: EntityTable<TrainingPlan, 'id'>
  exerciseDays!: EntityTable<ExerciseDay, 'id'>
  exercises!: EntityTable<Exercise, 'id'>
  progressTracks!: EntityTable<ProgressTrack, 'id'>
  // ...

  constructor() {
    super('TrackGainzDB')
    this.version(5).stores({
      users: '++id, name, email',
      trainingPlans: '++id, userId, name',
      exerciseDays: '++id, trainingPlanId, name',
      exercises: '++id, exerciseTemplateId, userId, exerciseDayId',
      // ...
    })
  }
}

export const db = new TrackGainzDB()
```

### Views Pattern

Views are page-level components that use composables and services:

```typescript
<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { ref, watch, provide } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useModalStore } from '@/stores/modalStore'
import { TrainingPlanService } from '@/services/TrainingPlanService'
import { handleAsync } from '@/utils/handleAsync'
import AppButton from '@/components/ui/base/AppButton.vue'

// ======================
// COMPOSABLES & SERVICES
// ======================
const router = useRouter()
const route = useRoute()
const modalStore = useModalStore()
const trainingPlanService = new TrainingPlanService()

// ======================
// REACTIVE STATE
// ======================
const trainingPlans = ref<TrainingPlan[]>([])
const isLoading = ref(false)

// ======================
// PROVIDE / INJECT
// ======================
provide('trainingPlans', trainingPlans)

// ======================
// METHODS
// ======================
const handleOpenTrainingPlan = (id: number) => {
  router.push(`/training-plan/${id}`)
}

// ======================
// WATCHERS
// ======================
watch(
  () => route.params.id,
  async () => {
    await handleAsync(
      async () => {
        trainingPlans.value = await trainingPlanService.getAll()
      },
      { isLoading, errorMessage: 'Failed to load data' }
    )
  },
  { immediate: true }
)
</script>
```

## Theme System

The app uses a **semantic CSS variable system** with multiple named themes. All color styling in templates must go through semantic utility classes — never raw Tailwind color classes.

### Rule: No Tailwind color classes in templates

**Wrong — hardcoded Tailwind colors, breaks theme switching:**

```vue
<div class="bg-gray-800 border border-gray-700">
  <h2 class="text-white">Title</h2>
  <p class="text-gray-400">Description</p>
</div>
```

**Correct — semantic classes that adapt to any theme:**

```vue
<div class="bg-surface border border-default">
  <h2 class="text-primary">Title</h2>
  <p class="text-muted">Description</p>
</div>
```

Tailwind utility classes for **layout, spacing, sizing, typography weight/size, transitions, rounded, shadow, flex, grid** etc. are fine. Only **color-related** classes must use the semantic system.

### Semantic Utility Classes

All available classes are defined in `src/assets/themes/utilities.css`. Use that file as the source of truth. The theme README at `src/assets/themes/README.md` documents every class with usage guidance.

Quick reference:

| Category   | Classes                                                                                                                                                                                                                                                                                            |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Background | `bg-main`, `bg-surface`, `bg-elevated`, `bg-hover`, `bg-subtle`, `bg-muted`, `bg-accent`, `bg-accent-subtle`, `bg-accent-muted`, `bg-accent-secondary`, `bg-success`, `bg-warning`, `bg-danger`, `bg-info`, `bg-skeleton-base`, `bg-skeleton-surface`, `bg-skeleton-elevated`, `bg-skeleton-muted` |
| Text       | `text-primary`, `text-secondary`, `text-muted`, `text-subtle`, `text-disabled`, `text-on-accent`, `text-accent`, `text-accent-stats`, `text-accent-secondary`, `text-success`, `text-warning`, `text-danger`, `text-info`                                                                          |
| Border     | `border-default`, `border-subtle`, `border-muted`, `border-accent`, `border-accent-subtle`, `border-success`, `border-warning`, `border-danger`, `border-info`                                                                                                                                     |
| Gradient   | `gradient-surface`, `gradient-surface-br`, `gradient-primary`, `gradient-primary-br`, `gradient-secondary`, `gradient-secondary-br`, `gradient-danger`, `gradient-danger-br`                                                                                                                       |

All classes support `hover:` variants (e.g. `hover:bg-hover`, `hover:text-accent`, `hover:border-accent`).

### Theme Architecture

- Themes live in `src/assets/themes/theme-<dark|light>-<name>.css`
- Active theme is set via `data-theme` attribute on `<html>` — managed by `settingsStore.setTheme()`
- Available themes are defined in the `Theme` enum in `src/types/index.ts`
- Current themes:

| Enum                  | Value           | File                      |
| --------------------- | --------------- | ------------------------- |
| `Theme.DARK_MIDNIGHT` | `dark-midnight` | `theme-dark-midnight.css` |
| `Theme.LIGHT_SOLAR`   | `light-solar`   | `theme-light-solar.css`   |

### useTheme Composable

Use `useTheme` only for **component-level color variants** (button colors, card highlight colors) — not for raw CSS colors:

```typescript
import { useTheme, type ButtonColorVariant, type ColorVariant } from '@/composables/useTheme'

const {
  getPrimaryButtonColors,
  getSecondaryButtonColors,
  getHighlightCardColors,
  getAvailableColors,
} = useTheme()

// Button colors: 'blue' | 'red' | 'green' | 'yellow' | 'purple' | 'gray'
const buttonClass = getPrimaryButtonColors('blue')

// Card colors: 'default' | 'yellow' | 'blue' | 'red' | 'green' | 'purple' | 'orange' | 'teal' | 'pink'
const cardColors = getHighlightCardColors('blue')
```

## Important Notes

- **No Tailwind color classes in templates**: Never use raw Tailwind color classes (e.g. `bg-gray-800`, `text-white`, `border-gray-700`) in Vue templates or components. Always use the semantic utility classes from `src/assets/themes/utilities.css`. See `src/assets/themes/README.md` for the full reference.
- **No inline SVGs in templates**: Never write `<svg>` elements directly in Vue templates. Always create a named icon component in `src/components/icons/` (following the `className` prop pattern of existing icons), export it from `src/components/icons/index.ts`, and use the component instead. Example: `<WarningIcon class-name="w-4 h-4 text-danger" />`.
- **Auto-imports**: Vue APIs (ref, computed, watch, etc.), Vue Router (useRouter, useRoute), and vue-i18n (useI18n) are auto-imported
- **Composables auto-import**: All composables from `src/composables/**` are auto-imported
- **Components auto-register**: Components in `src/components/` are auto-registered via unplugin-vue-components
- **Do NOT add comments** unless explicitly requested by the user
- **Always run lint and type-check** after making changes:
  ```bash
  npm run lint && npm run type-check
  ```
- **Offline-first**: App uses IndexedDB via Dexie; API calls are secondary
- **Logger**: Use `logger.info()`, `logger.error()`, etc. from `@/utils/logger` for logging
- **Flash messages**: Use `useFlashStore()` for user notifications (success, error, warning, info)
- **Modal management**: Use `useModalStore()` to manage modal state globally

## Database Tables

| Table             | Indexed Fields                                                                         |
| ----------------- | -------------------------------------------------------------------------------------- |
| users             | ++id, name, email                                                                      |
| trainingPlans     | ++id, userId, name                                                                     |
| exerciseDays      | ++id, trainingPlanId, name                                                             |
| exercises         | ++id, exerciseTemplateId, userId, exerciseDayId                                        |
| progressTracks    | ++id, exerciseId                                                                       |
| progressData      | ++id, progressTrackId, [exerciseId+createdAt]                                          |
| exerciseTemplates | ++id, userId, gifUrl, name, *targetMuscles, *secondaryMuscles, *bodyParts, *equipments |
| muscles           | ++id, name                                                                             |
| bodyParts         | ++id, name                                                                             |
| equipments        | ++id, name                                                                             |
| logs              | ++id, timestamp, level, message, sessionId, userAgent, userId                          |

## MCPs

Always use Context7 MCP when I need library/API documentation, code generation, setup or configuration steps without me having to explicitly ask.
