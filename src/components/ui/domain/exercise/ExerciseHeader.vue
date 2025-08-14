<template>
  <div
    class="flex gap-4 items-start"
    :class="{ 'cursor-pointer hover:bg-white/5 rounded-lg transition-colors ': clickable }"
    @click="handleClick"
  >
    <!-- Exercise Image -->
    <div class="w-12 h-12 bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0">
      <img
        :src="imageUrl || '/default_img.png'"
        :alt="name || 'Exercise'"
        class="w-full h-full object-cover rounded-lg"
        @error="(e) => ((e.target as HTMLImageElement).src = '/default_img.png')"
      />
    </div>

    <!-- Exercise Info -->
    <div class="flex-1 relative h-12">
      <!-- Gradient background (Exercise) -->
      <div
        class="absolute inset-0 rounded-lg"
        :style="
          color
            ? `background: linear-gradient(to right, ${color}99 0%, ${color}40 50%, transparent 100%)`
            : `background: linear-gradient(to right, #0f172a 0%, #1e293b 50%, transparent 100%)`
        "
      />

      <div class="relative px-3 py-1.5">
        <!-- Name (Both) -->
        <h3 class="text-sm font-semibold text-white">
          {{ name || 'No name' }}
        </h3>
        <!-- Note (Exercise) -->
        <p v-if="note" class="text-gray-400 text-xs">
          {{ note }}
        </p>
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
import type { Exercise } from '@/models/ExerciseModel'
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel'
import type { MuscleGroup } from '@/models/MuscleGroupModel'
import { ref, onMounted, watch } from 'vue'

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
}

const handleClick = () => {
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
