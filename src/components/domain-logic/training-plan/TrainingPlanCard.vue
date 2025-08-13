<template>
  <div
    v-bind="$attrs"
    style="margin-bottom: 0.75rem"
    :class="[
      'transition-all duration-200 touch-auto select-none px-4 py-3 rounded-2xl border border-gray-800 bg-slate-900',
      props.class,
      {
        'bg-gray-800/30 ring-1 ring-blue-500/50': isEditing,
        'cursor-pointer hover:bg-gray-800/20 active:bg-gray-800/30': !isReorderMode,
        'cursor-grab active:cursor-grabbing': isReorderMode && !isEditing,
      },
    ]"
    @click="!isEditing && !isReorderMode && $emit('click')"
  >
    <!-- Header Section -->
    <div class="flex items-start gap-3 mb-2">
      <!-- Drag Handle -->
      <div
        v-if="isReorderMode"
        class="drag-handle text-gray-500 hover:text-gray-400 transition-colors cursor-grab active:cursor-grabbing pt-1"
      >
        <DragHandle />
      </div>

      <!-- Content -->
      <div class="flex-1 min-w-0">
        <!-- Training Plan Name -->
        <div v-if="isEditing" class="mb-2">
          <input
            v-model="editName"
            @click.stop
            @keydown.enter="handleSave"
            @keydown.escape="isEditing = false"
            class="w-full text-lg font-semibold text-white bg-gray-800/50 border border-gray-600/50 rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all placeholder:text-gray-500"
            placeholder="Training plan name"
          />
        </div>
        <h3 v-else class="text-lg font-semibold text-white mb-1 leading-snug">
          {{ trainingPlan.name }}
        </h3>

        <!-- Note/Description -->
        <div v-if="isEditing" class="mb-3">
          <textarea
            v-model="editNote"
            @click.stop
            @keydown.escape="isEditing = false"
            class="w-full text-gray-300 text-sm bg-gray-800/50 border border-gray-600/50 rounded-xl px-3 py-1 resize-none focus:outline-none focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all placeholder:text-gray-500"
            placeholder="Add a description..."
            rows="2"
          ></textarea>
        </div>
        <p v-else class="text-gray-400 text-sm mb-1 leading-relaxed line-clamp-2">
          {{ trainingPlan.note || 'No description added yet' }}
        </p>
      </div>

      <!-- Action Button -->
      <div class="flex-shrink-0">
        <!-- Menu Button (default state) -->
        <button
          v-if="!isEditing"
          ref="menuButton"
          @click.stop="popupStore.toggle(popupId)"
          class="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-200 hover:bg-gray-700/50 rounded-xl transition-all duration-200 active:scale-95"
        >
          <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
          </svg>
        </button>

        <!-- Edit Actions -->
        <div v-if="isEditing" class="flex gap-2">
          <button
            @click.stop="handleSave"
            class="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-xl transition-all duration-200 active:scale-95"
          >
            Save
          </button>
          <button
            @click.stop="isEditing = false"
            class="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-gray-200 text-sm font-medium rounded-xl transition-all duration-200 active:scale-95"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>

    <!-- Stats Section -->
    <div class="flex items-center justify-between pt-2 border-t border-gray-700/30">
      <div class="flex items-center gap-4">
        <!-- Days Count -->
        <div class="flex items-center gap-1.5">
          <div class="w-1.5 h-1.5 bg-purple-500 rounded-full"></div>
          <span class="text-sm font-medium text-purple-400">
            {{ (trainingPlan.exerciseDays || []).length }}
          </span>
          <span class="text-xs text-gray-500">
            {{ (trainingPlan.exerciseDays || []).length === 1 ? 'Day' : 'Days' }}
          </span>
        </div>

        <!-- Exercises Count -->
        <div class="flex items-center gap-1.5">
          <div class="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
          <span class="text-sm font-medium text-blue-400">
            {{ (trainingPlan.exerciseDays || []).flatMap((day) => day.exercises || []).length }}
          </span>
          <span class="text-xs text-gray-500">
            {{ (trainingPlan.exerciseDays || []).flatMap((day) => day.exercises || []).length === 1 ? 'Exercise' : 'Exercises' }}
          </span>
        </div>
      </div>
    </div>
  </div>

  <!-- Training Plan Actions Menu -->
  <TrainingPlanActions
    :popup-id="popupId"
    :trigger-element="menuButton"
    @edit="handleEditTrainingPlan"
    @reorder="reorderPlans"
    @edit-days="emit('edit-days', trainingPlan.id)"
    @delete="removeTrainingPlan"
  />
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { TrainingPlan } from '@/models/TrainingPlanModel.ts'
import DragHandle from '@/components/ui/base/DragHandle.vue'
import TrainingPlanActions from './TrainingPlanActions.vue'
import { TrainingPlanService } from '@/services/TrainingPlanService.ts'
import { useFlashStore } from '@/stores/flashStore.ts'
import { usePopupStore } from '@/stores/popupStore.ts'
import { handleAsync } from '@/utils/handleAsync'
// ===== COMPONENT OPTIONS =====
defineOptions({
  inheritAttrs: false,
})

// ===== TYPES & INTERFACES =====
interface Props {
  isReorderMode?: boolean
  class?: string
}
// ===== PROPS & MODELS =====
const trainingPlan = defineModel('trainingPlan', {
  type: Object as () => TrainingPlan,
  required: true,
})
const props = defineProps<Props>()

// ===== EMITS =====
const emit = defineEmits<{
  click: []
  edit: []
  remove: [trainingPlanId: string | number]
  save: [updatedPlan: Partial<TrainingPlan>]
  'reorder-mode': [enable: boolean]
  'edit-days': [trainingPlanId: number]
}>()

// ===== COMPOSABLES & SERVICES =====
const flashStore = useFlashStore()
const popupStore = usePopupStore()
const trainingPlanService = new TrainingPlanService()

// ===== COMPUTED =====
const popupId = computed(() => `training-plan-actions-${trainingPlan.value.id}`)

// ===== REACTIVE STATE =====

// UI State
const isEditing = ref<boolean>(false)

// Form State
const editName = ref<string>('')
const editNote = ref<string>('')

// Template Refs
const menuButton = ref<HTMLElement | null>(null)

// ===== EDIT METHODS =====
const handleEditTrainingPlan = () => {
  // Initialize edit state with current values
  editName.value = trainingPlan.value.name
  editNote.value = trainingPlan.value.note || ''

  // Enter edit mode
  isEditing.value = true
}

const handleSave = async () => {
  // Validate inputs
  if (!editName.value.trim()) {
    flashStore.error('Training plan name is required')
    return
  }

  await handleAsync(
    async () => {
      await trainingPlanService.update({
        id: trainingPlan.value.id,
        name: editName.value.trim(),
        note: editNote.value.trim(),
      })
      trainingPlan.value.name = editName.value.trim()
      trainingPlan.value.note = editNote.value.trim()
      isEditing.value = false
    },
    {
      successMessage: 'Training plan updated successfully',
      errorMessage: 'Failed to update training plan',
    },
  )
}

// ===== ACTION METHODS =====

const reorderPlans = () => {
  emit('reorder-mode', true)
}

const removeTrainingPlan = async () => {
  if (trainingPlan.value.id === undefined) {
    return
  }

  try {
    await trainingPlanService.delete(trainingPlan.value.id)
    emit('remove', trainingPlan.value.id)
    flashStore.success('Training plan deleted successfully')
  } catch (error) {
    console.error('Failed to delete training plan:', error)
    flashStore.error('Failed to delete training plan')
  }
}
</script>
