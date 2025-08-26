<template>
  <div
    class="flex min-w-0 gap-4 items-start"
    :class="{ 'cursor-pointer rounded-lg transition-colors ': clickable }"
    @click="handleClick"
  >
    <!-- Exercise Image -->
    <div class="w-12 h-12 bg-gray-700 rounded-lg flex items-center justify-content flex-shrink-0">
      <img
        :src="imageUrl || '/default_img.png'"
        :alt="name || 'Exercise'"
        class="w-full h-full object-cover rounded-lg"
        @error="(e) => ((e.target as HTMLImageElement).src = '/default_img.png')"
      />
    </div>

    <!-- Exercise Info -->
    <div class="flex-1 h-12 min-w-0 relative">
      <!-- Gradient background (Exercise) -->
      <div
        class="absolute inset-0 rounded-lg"
        :style="
          color
            ? `background: linear-gradient(to right, ${color}99 0%, ${color}40 50%, transparent 100%)`
            : `background: linear-gradient(to right, #0f172a 0%, #1e293b 50%, transparent 100%)`
        "
      />

      <div class="relative px-3 pt-1">
        <!-- Name (Both) -->
        <h3 class="text-sm truncate font-semibold text-white">
          {{ name || 'No name' }}
        </h3>
        <!-- Note (Exercise) -->
        <div v-if="note" class="relative">
          <p
            ref="noteElement"
            class="text-gray-400 text-xs truncate break-all transition-colors"
            :class="{
              'cursor-pointer hover:text-gray-300': isOverflowing,
              'pointer-events-none': !isOverflowing,
            }"
            @click.stop="isOverflowing && (showNoteTooltip = !showNoteTooltip)"
            :title="isOverflowing ? note : ''"
          >
            {{ note }}
          </p>

          <!-- Small floating div below the note -->
          <div
            v-if="showNoteTooltip && isOverflowing"
            ref="tooltipRef"
            class="absolute top-full left-0 mt-1 bg-gray-800 text-white text-xs p-2 rounded shadow-lg max-w-xs z-10 break-words"
            @click.stop
          >
            {{ note }}
          </div>
        </div>
        <!-- Description (ExerciseTemplate) -->
        <p v-if="description" class="text-gray-500 text-xs mt-1">
          {{ description }}
        </p>
        <!-- Muscle groups (ExerciseTemplate) -->
        <div v-if="muscleGroups && muscleGroups.length" class="flex flex-wrap gap-1 mt-2">
          <span
            v-for="muscle in muscleGroups"
            :key="muscle.id || muscle.name"
            class="px-2 py-0.5 bg-blue-600/20 text-blue-300 text-xs rounded"
          >
            {{ muscle.name }}
          </span>
        </div>
      </div>
    </div>

    <!-- Action slot -->
    <div v-if="$slots.action" class="flex-shrink-0" @click.stop>
      <slot name="action" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onClickOutside } from '@vueuse/core'
import type { Exercise } from '@/models/ExerciseModel'
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel'
import type { MuscleGroup } from '@/models/MuscleGroupModel'

const props = defineProps<{
  exercise: Omit<Exercise, 'id'> | Omit<ExerciseTemplate, 'id'>
  clickable?: boolean
}>()

const emit = defineEmits<{
  click: [exercise: Omit<Exercise, 'id'> | Omit<ExerciseTemplate, 'id'>]
}>()

// Reactive display variables
const name = ref<string>('')
const imageUrl = ref<string>('')
const note = ref<string>('')
const color = ref<string>('')
const description = ref<string>('')
const muscleGroups = ref<MuscleGroup[]>([])
const showNoteTooltip = ref(false)
const noteElement = ref<HTMLElement | null>(null)
const tooltipRef = ref<HTMLElement | null>(null)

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
  const ex = props.exercise

  // Check if this is an Exercise (has exerciseTemplate) or ExerciseTemplate
  if ('exerciseTemplate' in ex) {
    // Exercise - get data from nested exerciseTemplate
    name.value = ex.exerciseTemplate?.name || ''
    imageUrl.value = ex.exerciseTemplate?.imageUrl || ''
    note.value = ex.note || ''
    color.value = ex.color || ''
  } else {
    // ExerciseTemplate - get data directly
    name.value = (ex as ExerciseTemplate).name || ''
    imageUrl.value = (ex as ExerciseTemplate).imageUrl || ''
    description.value = (ex as ExerciseTemplate).description || ''
    muscleGroups.value = (ex as ExerciseTemplate).muscleGroups || []
  }

  // Reset tooltip when data changes
  showNoteTooltip.value = false

  // Check overflow after DOM update
  nextTick(() => {
    // Force recomputation of isOverflowing
  })
}

const handleClick = () => {
  console.log('handleClick', props.clickable)
  if (props.clickable) {
    emit('click', props.exercise)
  }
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