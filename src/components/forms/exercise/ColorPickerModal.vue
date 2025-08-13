<template>
  <Modal modal-id="color-picker" modal-class="w-full max-w-md mx-4">
    <div class="space-y-6">
      <!-- Header -->
      <div class="text-center">
        <h2 class="text-xl font-semibold text-white mb-2">Choose Exercise Color</h2>
        <p class="text-gray-400 text-sm">Select a preset color or pick a custom one</p>
      </div>

      <!-- Preview -->
      <div class="bg-gray-900 rounded-lg p-4">
        <div class="flex gap-3 items-center">
          <div
            class="w-12 h-12 bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0"
          >
            <ExerciseImage
              :image-url="props.exercise?.exerciseTemplate?.imageUrl"
              :name="props.exercise?.exerciseTemplate?.name || 'Exercise Image'"
            />
          </div>
          <div class="flex-1 relative rounded-lg overflow-hidden">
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

      <!-- Preset Colors -->
      <div>
        <h3 class="text-sm font-medium text-gray-300 mb-3">Preset Colors</h3>
        <div class="grid grid-cols-6 gap-2">
          <button
            v-for="color in presetColors"
            :key="color"
            @click="selectPresetColor(color)"
            :class="[
              'relative h-12 rounded-lg overflow-hidden border-2 transition-all duration-200',
              selectedColor === color
                ? 'border-white shadow-lg scale-105'
                : 'border-gray-600 hover:border-gray-400 hover:scale-102',
            ]"
            :style="{ backgroundColor: color }"
          >
            <!-- Check mark for selected -->
            <div
              v-if="selectedColor === color"
              class="absolute inset-0 flex items-center justify-center"
            >
              <svg
                class="w-5 h-5 text-white drop-shadow-lg"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fill-rule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clip-rule="evenodd"
                />
              </svg>
            </div>
          </button>
        </div>
      </div>

      <!-- Custom Color Picker -->
      <div>
        <h3 class="text-sm font-medium text-gray-300 mb-3">Custom Color</h3>
        <div class="space-y-3">
          <!-- Color input -->
          <div class="flex gap-3 items-center">
            <input
              v-model="customColor"
              type="color"
              class="w-12 h-12 rounded-lg border-2 border-gray-600 bg-transparent cursor-pointer"
              @input="selectCustomColor"
            />
            <div class="flex-1">
              <input
                v-model="customColor"
                type="text"
                placeholder="#FF5722"
                class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                @input="selectCustomColor"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex gap-3 pt-4 border-t border-gray-700">
        <button
          @click="modalStore.close('color-picker')"
          class="flex-1 px-4 py-2 text-gray-400 hover:text-white border border-gray-600 hover:border-gray-500 rounded-lg transition-colors"
        >
          Cancel
        </button>
        <button
          @click="applyColor"
          class="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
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
import { ExerciseService } from '@/services/ExerciseService.ts'
import { useModalStore } from '@/stores/modalStore.ts'
import ExerciseImage from '@/components/ui/domain/exercise/ExerciseImage.vue'

import { handleAsync } from '@/utils/handleAsync'
const modalStore = useModalStore()
interface Props {
  exercise: Exercise | null
}

const props = defineProps<Props>()

const presetColors = [
  '#3B82F6', // Blue
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#06B6D4', // Cyan
  '#F97316', // Orange
  '#6366F1', // Indigo
  '#EF4444', // Red
  '#14B8A6', // Teal
  '#84CC16', // Lime
  '#F472B6', // Hot Pink
]

// State
const selectedColor = ref<string | null>(
  props.exercise?.color === undefined ? '#3B82F6' : props.exercise.color,
)
const customColor = ref('#FF5722')

// Computed
const previewGradient = computed(() => {
  const color = selectedColor.value
  return {
    background: `linear-gradient(to right, ${color}99 0%, ${color}40 50%, transparent 100%)`,
  }
})

// Methods
const selectPresetColor = (color: string) => {
  selectedColor.value = color
}

const selectCustomColor = () => {
  selectedColor.value = customColor.value
}


const applyColor = async () => {
  const exerciseService = new ExerciseService()
  const localExercise = props.exercise

  localExercise!.color = selectedColor.value ?? undefined
  await handleAsync(
    async () => {
      await exerciseService.update(localExercise!)
      modalStore.close('color-picker')
    },
    {
      successMessage: 'Color updated successfully!',
      errorMessage: 'Failed to update color',
    },
  )
}

// Watch for prop changes
watch(
  () => props.exercise?.color,
  (newColor: string | undefined) => {
    selectedColor.value = newColor ?? null
  },
  { immediate: true },
)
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
</style>
