<template>
  <Modal modal-id="color-picker" modal-class="w-full max-w-md mx-4">
    <div class="space-y-5">
      <!-- Color Mode Toggle -->
      <div class="grid grid-cols-2 gap-2">
        <button
          @click="colorMode = 'theme'"
          :class="[
            'flex flex-col items-start gap-1 rounded-lg border-2 px-3 py-2.5 transition-all duration-200',
            colorMode === 'theme'
              ? 'border-accent bg-accent-subtle'
              : 'border-subtle bg-surface hover:border-default',
          ]"
        >
          <span
            :class="[
              'text-sm font-semibold',
              colorMode === 'theme' ? 'text-accent' : 'text-secondary',
            ]"
          >
            App Theme
          </span>
          <span class="text-xs text-muted leading-tight">Follows the active theme</span>
        </button>

        <button
          @click="colorMode = 'custom'"
          :class="[
            'flex flex-col items-start gap-1 rounded-lg border-2 px-3 py-2.5 transition-all duration-200',
            colorMode === 'custom'
              ? 'border-accent bg-accent-subtle'
              : 'border-subtle bg-surface hover:border-default',
          ]"
        >
          <span
            :class="[
              'text-sm font-semibold',
              colorMode === 'custom' ? 'text-accent' : 'text-secondary',
            ]"
          >
            Custom Color
          </span>
          <span class="text-xs text-muted leading-tight">Pick your own color</span>
        </button>
      </div>

      <!-- Preview -->
      <div class="bg-main rounded-md p-4">
        <div class="flex gap-3 items-center">
          <div
            class="w-12 h-12 bg-elevated rounded-md flex items-center justify-center flex-shrink-0"
          >
            <ExerciseImage
              :image-src="props.exercise?.exerciseTemplate?.imageSrc"
              :name="props.exercise?.exerciseTemplate?.name || 'Exercise Image'"
            />
          </div>
          <div class="flex-1 relative rounded-md overflow-hidden bg-surface">
            <div class="absolute inset-0" :style="previewGradient"></div>
            <div class="relative px-3 py-2">
              <h3 class="text-sm font-semibold text-primary">
                {{ exercise?.exerciseTemplate?.name || 'Exercise Name' }}
              </h3>
              <p class="text-muted text-xs">Preview of selected color</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Custom color controls (disabled in theme mode) -->
      <div
        :class="[
          'space-y-4 transition-opacity duration-200',
          isPickerDisabled ? 'opacity-30 pointer-events-none select-none' : '',
        ]"
      >
        <!-- Recent colors -->
        <div v-if="recentColors.length" class="flex items-center gap-2">
          <div class="text-xs text-muted">Recent:</div>
          <template v-for="color in recentColors.slice(0, 5)" :key="color">
            <button
              :style="{ background: color }"
              class="w-6 h-6 rounded-md border border-muted hover:border-primary transition"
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
      </div>

      <!-- Actions -->
      <div class="flex gap-3 pt-4 border-t border-muted">
        <AppButton
          @click="modalStore.close('color-picker')"
          variant="secondary"
          intent="neutral"
          class="flex-1"
        >
          Cancel
        </AppButton>
        <AppButton @click="applyColor" variant="primary" intent="default" class="flex-1">
          Apply
        </AppButton>
      </div>
    </div>
  </Modal>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { ref, computed, watch } from 'vue'
import Modal from '@/components/ui/interaction/Modal.vue'
import AppButton from '@/components/ui/base/AppButton.vue'
import type { Exercise } from '@/models/ExerciseModel.ts'
import type { ColorMode } from '@/types'
import { useModalStore } from '@/stores/modalStore.ts'
import ExerciseImage from '@/components/domain/exercise/ExerciseImage.vue'
import { useExercise } from '@/composables/domain/useExercise'

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  exercise: Exercise | null
}

// ======================
// PROPS
// ======================
const props = defineProps<Props>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const modalStore = useModalStore()
const { updateExercise } = useExercise()

// ======================
// REACTIVE STATE
// ======================
const selectedColor = ref<string>('#3B82F6')
const colorMode = ref<ColorMode>('theme')
const recentColors = ref<string[]>([])

// ======================
// COMPUTED
// ======================
const isPickerDisabled = computed(() => colorMode.value === 'theme')

const previewGradient = computed(() => {
  if (colorMode.value === 'theme') {
    const isAlt = (props.exercise?.id ?? 0) % 2 !== 0
    return {
      background: isAlt
        ? 'linear-gradient(to right, var(--exercise-gradient-bright) 0%, var(--exercise-gradient-bright-fade) 65%, transparent 100%)'
        : 'linear-gradient(to right, var(--exercise-gradient-subtle) 0%, var(--exercise-gradient-subtle-fade) 65%, transparent 100%)',
    }
  }
  const hex = selectedColor.value
  return {
    background: `linear-gradient(to right, ${hex}BF 0%, ${hex}40 65%, transparent 100%)`,
  }
})

// ======================
// METHODS
// ======================
const resolveInitialColorMode = (exercise: Exercise | null): ColorMode => {
  if (!exercise) return 'theme'
  if (exercise.colorMode) return exercise.colorMode
  return exercise.color ? 'custom' : 'theme'
}

const applyColor = async () => {
  const localExercise = props.exercise
  if (!localExercise) return

  localExercise.colorMode = colorMode.value

  if (colorMode.value === 'custom') {
    localExercise.color = selectedColor.value
  }

  await updateExercise(
    localExercise,
    () => {
      modalStore.close('color-picker')
      if (colorMode.value === 'custom') {
        let recent: string[] = JSON.parse(localStorage.getItem('recentColors') || '[]')
        recent = recent.filter((c) => c !== selectedColor.value)
        recent.unshift(selectedColor.value)
        recent = recent.slice(0, 5)
        localStorage.setItem('recentColors', JSON.stringify(recent))
      }
    },
    {
      successMessage: 'Color updated successfully!',
      errorMessage: 'Failed to update color',
    },
  )
}

// ======================
// WATCHERS
// ======================
watch(
  () => modalStore.isOpen('color-picker'),
  (isOpen) => {
    if (isOpen) {
      colorMode.value = resolveInitialColorMode(props.exercise)
      selectedColor.value = props.exercise?.color ?? '#3B82F6'
      recentColors.value = JSON.parse(localStorage.getItem('recentColors') || '[]')
    }
  },
)

watch(
  () => props.exercise,
  () => {
    if (modalStore.isOpen('color-picker')) {
      colorMode.value = resolveInitialColorMode(props.exercise)
      selectedColor.value = props.exercise?.color ?? '#3B82F6'
    }
  },
  { deep: true, immediate: true },
)

const vuetifyDefaultSwatches: string[][] = [
  ['#b91c1c', '#dc2626', '#ef4444', '#f87171', '#fca5a5', '#fecaca'],
  ['#15803d', '#16a34a', '#22c55e', '#4ade80', '#86efac', '#bbf7d0'],
  ['#1d4ed8', '#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe'],
  ['#a16207', '#ca8a04', '#eab308', '#facc15', '#fde047', '#fef08a'],
  ['#7e22ce', '#9333ea', '#a855f7', '#c084fc', '#d8b4fe', '#e9d5ff'],
  ['#c2410c', '#ea580c', '#f97316', '#fb923c', '#fdba74', '#fed7aa'],
  ['#0e7490', '#0891b2', '#06b6d4', '#22d3ee', '#67e8f9', '#a5f3fc'],
  ['#a21caf', '#c026d3', '#d946ef', '#e879f9', '#f0abfc', '#f5d0fe'],
  ['#4d7c0f', '#65a30d', '#84cc16', '#a3e635', '#bef264', '#d9f99d'],
  ['#0f766e', '#0d9488', '#14b8a6', '#2dd4bf', '#5eead4', '#99f6e4'],
  ['#047857', '#059669', '#10b981', '#34d399', '#6ee7b7', '#a7f3d0'],
  ['#0369a1', '#0284c7', '#0ea5e9', '#38bdf8', '#7dd3fc', '#bae6fd'],
  ['#4338ca', '#4f46e5', '#6366f1', '#818cf8', '#a5b4fc', '#c7d2fe'],
  ['#6d28d9', '#7c3aed', '#8b5cf6', '#a78bfa', '#c4b5fd', '#ddd6fe'],
  ['#334155', '#475569', '#64748b', '#94a3b8', '#cbd5e1', '#e2e8f0'],
  ['#3f3f46', '#52525b', '#71717a', '#a1a1aa', '#d4d4d8', '#e4e4e7'],
]
</script>

<style scoped>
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
