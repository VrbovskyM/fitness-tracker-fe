<template>
  <div class="flex min-w-0 gap-4 items-start relative" :class="cardClasses" @click="handleClick">
    <!-- Exercise Image / Icon -->
    <div
      class="w-12 h-12 bg-elevated rounded-md flex items-center justify-center flex-shrink-0 relative"
      :class="imageContainerClasses"
    >
      <!-- Create new mode - Plus icon -->
      <svg
        v-if="mode === 'create'"
        xmlns="http://www.w3.org/2000/svg"
        class="h-6 w-6 text-muted"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
      </svg>

      <!-- Edit/View modes - Exercise image -->
      <img
        v-else
        :src="gifUrl || '/default_img.png'"
        :alt="name || 'Exercise'"
        class="w-full h-full object-cover rounded-lg"
        :class="{ 'opacity-80': mode === 'edit' }"
        @error="(e) => ((e.target as HTMLImageElement).src = '/default_img.png')"
      />

      <!-- Edit indicator overlay -->
      <div
        v-if="mode === 'edit'"
        class="absolute -top-1 -right-1 w-5 h-5 bg-accent-secondary rounded-full flex items-center justify-center"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-3 w-3 text-on-accent"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
          />
        </svg>
      </div>
    </div>

    <!-- Exercise Info -->
    <div class="flex-1 min-w-0 relative" :class="contentClasses">
      <!-- Gradient background for view/edit modes -->
      <div
        v-if="mode !== 'create'"
        class="absolute inset-0 rounded-lg"
        :style="backgroundGradient"
      />

      <div class="relative px-3 pt-1" :class="{ 'px-0 pt-0': mode === 'create' }">
        <!-- Create mode content -->
        <template v-if="mode === 'create'">
          <h3 class="text-sm font-semibold text-secondary mb-1">Select Exercise Template</h3>
          <p class="text-xs text-subtle">Tap to browse and filter exercises</p>
        </template>

        <!-- Edit/View mode content -->
        <template v-else>
          <!-- Name Input for Edit/Create mode -->
          <div v-if="mode === 'edit'" class="relative group">
            <input
              ref="nameInput"
              v-model="name"
              @input="emit('nameChanged', name)"
              @click.stop
              class="text-sm font-semibold text-primary bg-transparent border-0 border-b border-b-accent-secondary-subtle pr-8 py-0 focus:outline-none w-full transition-all duration-200 focus:border-b-accent-secondary"
              :placeholder="name"
            />
            <!-- Edit icon indicator -->
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-3 w-3 text-accent-secondary-stats absolute right-1 top-1/2 transform -translate-y-1/2 opacity-60"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
          </div>

          <!-- Name Display for View mode -->
          <h3 v-else class="text-sm truncate font-semibold text-primary mb-1">
            {{ (name || 'No name').replace(/\b\w/g, (c: string) => c.toUpperCase()) }}
          </h3>

          <!-- Template info and hint -->
          <p
            v-if="mode === 'edit'"
            class="text-accent-secondary-stats text-xs flex items-center justify-between"
          >
            <span class="text-muted">Tap to change template</span>
          </p>

          <!-- Note (only in view mode) -->
          <div v-if="note && mode === 'view'" class="relative">
            <p
              ref="noteElement"
              class="text-secondary text-xs truncate break-all transition-colors"
              :class="{
                'cursor-pointer hover:text-primary': isOverflowing,
                'pointer-events-none': !isOverflowing,
              }"
              :style="{
                textShadow: '0 0.5px 1px rgba(0, 0, 0, 0.4)',
              }"
              @click.stop="isOverflowing && (showNoteTooltip = !showNoteTooltip)"
              :title="isOverflowing ? note : ''"
            >
              {{ note }}
            </p>

            <!-- Tooltip -->
            <div
              v-if="showNoteTooltip && isOverflowing"
              ref="tooltipRef"
              class="absolute top-full left-0 mt-1 bg-surface text-primary text-xs p-2 rounded-md shadow-lg max-w-xs z-10 break-words"
              @click.stop
            >
              {{ note }}
            </div>
          </div>
        </template>
      </div>
    </div>

    <!-- Right side content -->
    <div class="flex-shrink-0 flex items-center">
      <!-- Action slot for view mode -->
      <div v-if="$slots.action && mode === 'view'" @click.stop>
        <slot name="action" />
      </div>

      <!-- Chevron for create/edit modes -->
      <svg
        v-if="mode === 'create' || mode === 'edit'"
        xmlns="http://www.w3.org/2000/svg"
        class="h-5 w-5"
        :class="mode === 'edit' ? 'text-accent-secondary-stats' : 'text-muted'"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m9 5 7 7-7 7" />
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onClickOutside } from '@vueuse/core'
import type { Exercise } from '@/models/ExerciseModel.ts'

type Mode = 'view' | 'create' | 'edit'

const props = defineProps<{
  exercise?: Omit<Exercise, 'id'> // Optional for create mode
  mode?: Mode // Optional, defaults to view
  index?: number
}>()

const emit = defineEmits<{
  click: [exercise?: Omit<Exercise, 'id'>]
  selectTemplate: [] // For create mode
  nameChanged: [newName: string]
}>()
defineExpose({
  focus: () => {
    nameInput.value?.focus()
  },
})
// Reactive display variables
const name = ref<string>('')
const gifUrl = ref<string>('')
const note = ref<string>('')
const color = ref<string>('')
const showNoteTooltip = ref(false)
const noteElement = ref<HTMLElement | null>(null)
const tooltipRef = ref<HTMLElement | null>(null)
const nameInput = ref<HTMLInputElement | null>(null)

// Computed gradient style for the exercise header background
const backgroundGradient = computed(() => {
  if (color.value) {
    return {
      background: `linear-gradient(to right, ${color.value}BF 0%, ${color.value}40 65%, transparent 100%)`,
    }
  }
  const isAlt = (props.index ?? 0) % 2 !== 0
  return isAlt
    ? {
        background:
          'linear-gradient(to right, var(--exercise-gradient-bright) 0%, var(--exercise-gradient-bright-fade) 65%, transparent 100%)',
      }
    : {
        background:
          'linear-gradient(to right, var(--exercise-gradient-subtle) 0%, var(--exercise-gradient-subtle-fade) 65%, transparent 100%)',
      }
})

// Computed classes based on mode
const cardClasses = computed(() => ({
  'cursor-pointer rounded-md transition-all duration-200': true,
  'hover:bg-hover border-2 border-dashed border-muted hover:border-subtle p-2':
    props.mode === 'create',
  'border-2 border-dashed border-accent-secondary-subtle hover:border-accent-secondary rounded-md p-2 hover:bg-accent-secondary-muted':
    props.mode === 'edit',
}))

const imageContainerClasses = computed(() => ({
  'bg-elevated/50 border-2 border-dashed border-muted': props.mode === 'create',
}))

const contentClasses = computed(() => ({
  'h-12': props.mode !== 'create',
}))

// Close tooltip when clicking outside of it
onClickOutside(tooltipRef, () => {
  showNoteTooltip.value = false
})

const isOverflowing = computed(() => {
  const element = noteElement.value
  if (!element) return false
  return (element.scrollWidth ?? 0) > (element.clientWidth ?? 0)
})

const init = () => {
  if (props.exercise && props.mode !== 'create') {
    const ex = props.exercise
    name.value = ex.exerciseTemplate?.name || ''
    gifUrl.value = ex.exerciseTemplate?.gifUrl || ''
    note.value = ex.note || ''

    if (ex.colorMode === 'theme') {
      color.value = ''
    } else if (ex.colorMode === 'custom') {
      color.value = ex.color || ''
    }
  }

  showNoteTooltip.value = false

  // Check overflow after DOM update
  nextTick(() => {
    // Force recomputation of isOverflowing
  })
}

const handleClick = () => {
  if (props.mode === 'view') {
    emit('click', props.exercise)
    return
  }
  emit('selectTemplate')
}

onMounted(() => {
  init()
})

watch(
  () => props.exercise,
  () => {
    init()
  },
  { deep: true },
)
</script>
