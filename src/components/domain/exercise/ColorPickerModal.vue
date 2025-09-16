<template>
  <Modal modal-id="color-picker" modal-class="w-full max-w-md mx-4">
    <div class="space-y-6">
      <!-- Preview -->
      <div class="bg-gray-900 rounded-md p-4">
        <div class="flex gap-3 items-center">
          <div
            class="w-12 h-12 bg-gray-700 rounded-md flex items-center justify-center flex-shrink-0"
          >
            <ExerciseImage
              :gif-url="props.exercise?.exerciseTemplate?.gifUrl"
              :name="props.exercise?.exerciseTemplate?.name || 'Exercise Image'"
            />
          </div>
          <div class="flex-1 relative rounded-md overflow-hidden">
            <div class="absolute inset-0" :style="previewGradient"></div>
            <div class="relative px-3 py-2">
              <h3 class="text-sm font-semibold text-white">
                {{ exercise?.exerciseTemplate?.name || 'Exercise Name' }}
              </h3>
              <p class="text-gray-400 text-xs">Preview of selected color</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent colors -->
      <div v-if="recentColors.length" class="flex items-center gap-2">
        <div class="text-xs text-gray-400">Recent:</div>
        <template v-for="(color) in recentColors.slice(0, 5)" :key="color">
          <button
        :style="{ background: color }"
        class="w-6 h-6 rounded-md border border-gray-600 hover:border-white transition"
        @click="selectedColor = color"
        :aria-label="`Use recent color ${color}`"
          ></button>
        </template>
      </div>

      <!-- Color picker -->
      <v-color-picker
        v-model="selectedColor"
        bg-color="#1e2939"
        hide-inputs
        show-swatches
        :swatches="vuetifyDefaultSwatches"
        swatches-max-height="150px"
        min-width="100%"
      ></v-color-picker>

      <!-- Actions -->
      <div class="flex gap-3 pt-4 border-t border-gray-700">
        <button
          @click="modalStore.close('color-picker')"
          class="flex-1 px-4 py-2 text-gray-400 hover:text-white border border-gray-600 hover:border-gray-500 rounded-md transition-colors"
        >
          Cancel
        </button>
        <button
          @click="applyColor"
          class="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors font-medium"
        >
          Apply Color
        </button>
      </div>
    </div>
  </Modal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import Modal from '@/components/ui/interaction/Modal.vue'
import type { Exercise } from '@/models/ExerciseModel.ts'
import { useModalStore } from '@/stores/modalStore.ts'
import ExerciseImage from '@/components/domain/exercise/ExerciseImage.vue'
import { useExercise } from '@/composables/domain/useExercise'

const modalStore = useModalStore()
const { updateExercise } = useExercise()
interface Props {
  exercise: Exercise | null
}

const props = defineProps<Props>()

// State
const selectedColor = ref<string | null>('#3B82F6')
const recentColors = ref<string[]>([])
// Computed
const previewGradient = computed(() => {
  const color = selectedColor.value
  return {
    background: `linear-gradient(to right, ${color}BF 0%, ${color}40 65%, transparent 100%)`,
  }
})

const applyColor = async () => {
  const localExercise = props.exercise

  if (!localExercise) return

  localExercise.color = selectedColor.value ?? undefined

  await updateExercise(
    localExercise,
    () => {
      modalStore.close('color-picker')
      let recentColors = JSON.parse(localStorage.getItem('recentColors') || '[]')
      recentColors = recentColors.filter((c: string) => c !== selectedColor.value)
      recentColors.unshift(selectedColor.value)
      recentColors = recentColors.slice(0, 5)
      localStorage.setItem('recentColors', JSON.stringify(recentColors))
    },
    {
      successMessage: 'Color updated successfully!',
      errorMessage: 'Failed to update color',
    },
  )
}

// Reset color when modal opens
watch(
  () => modalStore.isOpen('color-picker'),
  (isOpen) => {
    if (isOpen) {
      // Reset to exercise's saved color when modal opens
      selectedColor.value = props.exercise?.color ?? '#3B82F6'
      recentColors.value = JSON.parse(localStorage.getItem('recentColors') || '[]')
    }
  }
)

// Also watch for prop changes (when different exercise is selected)
watch(
  () => props.exercise?.color,
  (newColor: string | undefined) => {
    // Only update if modal is open, to reset the color to saved value
    if (modalStore.isOpen('color-picker')) {
      selectedColor.value = newColor ?? '#3B82F6'
    }
  },
  { immediate: true }
)

const vuetifyDefaultSwatches: string[][] = [
  // Red - 700, 600, 500, 400, 300, 200
  ['#b91c1c', '#dc2626', '#ef4444', '#f87171', '#fca5a5', '#fecaca'],

  // Green - 700, 600, 500, 400, 300, 200
  ['#15803d', '#16a34a', '#22c55e', '#4ade80', '#86efac', '#bbf7d0'],

  // Blue - 700, 600, 500, 400, 300, 200
  ['#1d4ed8', '#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe'],

  // Yellow - 700, 600, 500, 400, 300, 200
  ['#a16207', '#ca8a04', '#eab308', '#facc15', '#fde047', '#fef08a'],

  // Purple - 700, 600, 500, 400, 300, 200
  ['#7e22ce', '#9333ea', '#a855f7', '#c084fc', '#d8b4fe', '#e9d5ff'],

  // Orange - 700, 600, 500, 400, 300, 200
  ['#c2410c', '#ea580c', '#f97316', '#fb923c', '#fdba74', '#fed7aa'],

  // Cyan - 700, 600, 500, 400, 300, 200
  ['#0e7490', '#0891b2', '#06b6d4', '#22d3ee', '#67e8f9', '#a5f3fc'],

  // Fuchsia - 700, 600, 500, 400, 300, 200
  ['#a21caf', '#c026d3', '#d946ef', '#e879f9', '#f0abfc', '#f5d0fe'],

  // Lime - 700, 600, 500, 400, 300, 200
  ['#4d7c0f', '#65a30d', '#84cc16', '#a3e635', '#bef264', '#d9f99d'],

  // Teal - 700, 600, 500, 400, 300, 200
  ['#0f766e', '#0d9488', '#14b8a6', '#2dd4bf', '#5eead4', '#99f6e4'],

  // Emerald - 700, 600, 500, 400, 300, 200
  ['#047857', '#059669', '#10b981', '#34d399', '#6ee7b7', '#a7f3d0'],

  // Sky - 700, 600, 500, 400, 300, 200
  ['#0369a1', '#0284c7', '#0ea5e9', '#38bdf8', '#7dd3fc', '#bae6fd'],

  // Indigo - 700, 600, 500, 400, 300, 200
  ['#4338ca', '#4f46e5', '#6366f1', '#818cf8', '#a5b4fc', '#c7d2fe'],
  
  // Violet - 700, 600, 500, 400, 300, 200
  ['#6d28d9', '#7c3aed', '#8b5cf6', '#a78bfa', '#c4b5fd', '#ddd6fe'],

  // Slate - 700, 600, 500, 400, 300, 200
  ['#334155', '#475569', '#64748b', '#94a3b8', '#cbd5e1', '#e2e8f0'],

  // Zinc - 700, 600, 500, 400, 300, 200
  ['#3f3f46', '#52525b', '#71717a', '#a1a1aa', '#d4d4d8', '#e4e4e7'],
];
</script>
<style scoped>
/* Custom color input styling */
input[type='color'] {
  appearance: none;
  -webkit-appearance: none;
  border: none;
  cursor: pointer;
}

input[type='color']::-webkit-color-swatch-wrapper {
  padding: 0;
}

input[type='color']::-webkit-color-swatch {
  border: none;
  border-radius: 0.5rem;
}

/* Remove Vuetify color picker backdrop/shadow */
:deep(.v-color-picker) {
  box-shadow: none !important;
  background: transparent !important;
  border: none !important;
  outline: none !important;
}

:deep(.v-color-picker__swatches) {
  box-shadow: none !important;
  background: transparent !important;
  border: none !important;
  border-bottom: none !important;
  border-top: none !important;
}

:deep(.v-color-picker__canvas) {
  box-shadow: none !important;
  border: none !important;
  border-bottom: none !important;
}

:deep(.v-color-picker__controls) {
  border: none !important;
  border-top: none !important;
  border-bottom: none !important;
}

:deep(.v-color-picker__edit) {
  border: none !important;
  border-top: none !important;
}

:deep(.v-color-picker__preview) {
  border: none !important;
  border-bottom: none !important;
}
</style>
