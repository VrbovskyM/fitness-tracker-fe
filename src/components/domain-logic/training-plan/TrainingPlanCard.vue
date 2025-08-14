<template>
  <div
    v-bind="$attrs"
    class="bg-gradient-to-br from-gray-800/60 to-gray-800/30 backdrop-blur-sm rounded-lg p-2 mb-1.5 border border-gray-700/30 shadow-sm hover:shadow-md transition-all duration-200"
    :class="[
      props.class,
      {
        'border-blue-400/50 bg-gray-800/80': isEditing,
        'cursor-pointer hover:border-gray-600/50': !isReorderMode && !isEditing,
        'cursor-grab active:cursor-grabbing': isReorderMode && !isEditing,
      },
    ]"
    @click="!isEditing && !isReorderMode && $emit('click')"
  >
    <!-- Main Content Row -->
    <div class="flex items-center gap-2.5 mb-1.5">
      <!-- Drag Handle -->
      <div
        v-if="isReorderMode"
        class="drag-handle text-gray-500 hover:text-gray-400 transition-colors cursor-grab active:cursor-grabbing flex-shrink-0"
      >
        <DragHandle />
      </div>

      <!-- Content -->
      <div class="flex-1 min-w-0">
        <div class="flex flex-col ml-3.5">
          <!-- Training Plan Name -->
          <div class="flex items-center gap-1.5 mb-1">
            <div v-if="isEditing" class="flex-1">
              <input
                v-model="editName"
                @click.stop
                @keydown.enter="handleSave"
                @keydown.escape="isEditing = false"
                class="w-full text-base font-medium text-white bg-gray-900/50 border border-gray-600/50 rounded px-2 py-1.5 focus:outline-none focus:border-blue-400 transition-all placeholder:text-gray-500"
                placeholder="Training plan name"
              />
            </div>
            <h3 v-else class="text-base font-medium text-white truncate">
              {{ trainingPlan.name }}
            </h3>
          </div>

          <!-- Note/Description -->
          <div v-if="isEditing" class="mt-1">
            <textarea
              v-model="editNote"
              @click.stop
              @keydown.escape="isEditing = false"
              class="w-full text-sm text-gray-300 bg-gray-900/50 border border-gray-600/50 rounded px-2 py-1.5 resize-none focus:outline-none focus:border-blue-400 transition-all placeholder:text-gray-500"
              placeholder="Add description..."
              rows="2"
            ></textarea>
          </div>
          <p v-else class="text-gray-400 text-sm truncate">
            {{ trainingPlan.note || 'No description' }}
          </p>
        </div>
        <!-- Stats Row -->
        <div class="flex items-center gap-4 mt-2 ml-3.5">
          <!-- Days Count -->
          <div class="flex items-center gap-1">
            <div class="w-1 h-1 bg-purple-400 rounded-full"></div>
            <span class="text-sm font-medium text-purple-400">
              {{ (trainingPlan.exerciseDays || []).length }}
            </span>
            <span class="text-xs text-gray-500">
              {{ (trainingPlan.exerciseDays || []).length === 1 ? 'day' : 'days' }}
            </span>
          </div>

          <!-- Exercises Count -->
          <div class="flex items-center gap-1">
            <div class="w-1 h-1 bg-blue-400 rounded-full"></div>
            <span class="text-sm font-medium text-blue-400">
              {{ (trainingPlan.exerciseDays || []).flatMap((day) => day.exercises || []).length }}
            </span>
            <span class="text-xs text-gray-500">
              {{
                (trainingPlan.exerciseDays || []).flatMap((day) => day.exercises || []).length === 1
                  ? 'exercise'
                  : 'exercises'
              }}
            </span>
          </div>
        </div>
      </div>

      <!-- Action Button -->
      <div class="flex-shrink-0">
        <!-- Menu Button (default state) -->
        <button
          v-if="!isEditing"
          ref="menuButton"
          @click.stop="popupStore.toggle(popupId)"
          class="w-8 h-10 flex items-center justify-center text-gray-400 hover:text-gray-200 hover:bg-gray-700/50 rounded transition-all duration-200"
        >
          <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path
              d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"
            />
          </svg>
        </button>

        <!-- Edit Actions -->
        <div v-if="isEditing" class="flex gap-2">
          <button
            @click.stop="handleSave"
            class="px-3 py-1.5 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white text-sm font-medium rounded transition-all duration-200"
          >
            Save
          </button>
          <button
            @click.stop="isEditing = false"
            class="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-gray-200 text-sm font-medium rounded transition-all duration-200"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>

    <!-- Progress bar -->
    <div class="h-0.5 bg-gray-700 rounded-full overflow-hidden">
      <div
        class="h-full bg-gradient-to-r from-purple-400 to-purple-500 transition-all duration-500"
        :style="{ width: Math.min((trainingPlan.exerciseDays || []).length * 20, 100) + '%' }"
      ></div>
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
