<template>
  <div
    class="flex min-w-0 gap-4 items-start relative cursor-pointer rounded-md transition-all duration-200"
    @click="emit('click', exercise)"
  >
    <div
      class="w-12 h-12 bg-elevated rounded-md flex items-center justify-center shrink-0 relative"
    >
      <ExerciseImage
        :image-src="exercise.exerciseTemplate?.imageSrc"
        :name="name || 'Exercise'"
        size="fill"
        class="object-cover rounded-lg"
      />
    </div>

    <div class="flex-1 min-w-0 relative h-12">
      <div class="absolute inset-0 rounded-lg" :style="backgroundGradient" />
      <div class="relative px-3 pt-1">
        <h3 class="text-sm truncate font-semibold text-primary mb-1">
          {{ (name || 'No name').replace(/\b\w/g, (c: string) => c.toUpperCase()) }}
        </h3>
        <div v-if="note" class="relative">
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

          <div
            v-if="showNoteTooltip && isOverflowing"
            ref="tooltipRef"
            class="absolute top-full left-0 mt-1 bg-surface text-primary text-xs p-2 rounded-md shadow-lg max-w-xs z-10 break-words"
            @click.stop
          >
            {{ note }}
          </div>
        </div>
      </div>
    </div>
    <div class="shrink-0 flex items-center">
      <slot name="status" />
      <div v-if="$slots.action" @click.stop>
        <slot name="action" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { onClickOutside } from '@vueuse/core'
import type { Exercise } from '@/models/ExerciseModel'

// ======================
// PROPS
// ======================
const props = defineProps<{
  exercise: Omit<Exercise, 'id'>
  index?: number
}>()

// ======================
// EMITS
// ======================
const emit = defineEmits<{
  click: [exercise: Omit<Exercise, 'id'>]
}>()

// ======================
// REACTIVE STATE
// ======================
const showNoteTooltip = ref(false)
const noteElement = ref<HTMLElement | null>(null)
const tooltipRef = ref<HTMLElement | null>(null)

// ======================
// COMPUTED
// ======================
const name = computed(() => props.exercise.exerciseTemplate?.name)
const note = computed(() => props.exercise.note)
const backgroundGradient = computed(() => {
  const { colorMode, color } = props.exercise
  if (colorMode === 'custom' && color) {
    return {
      background: `linear-gradient(to right, ${color}BF 0%, ${color}40 65%, transparent 100%)`,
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

const isOverflowing = computed(() => {
  const element = noteElement.value
  return !!element && element.scrollWidth > element.clientWidth
})

onClickOutside(tooltipRef, () => {
  showNoteTooltip.value = false
})
</script>
