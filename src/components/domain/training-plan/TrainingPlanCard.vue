<template>
  <div
    v-bind="$attrs"
    class="gradient-surface-br backdrop-blur-sm rounded-md p-2 mb-1.5 border border-muted shadow-sm hover:shadow-md transition-all duration-200"
    :class="[
      props.class,
      {
        'border-default': isEditing,
        'cursor-pointer hover:border-subtle': !isReorderMode && !isEditing,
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
        class="drag-handle text-muted hover:text-secondary transition-colors cursor-grab active:cursor-grabbing flex-shrink-0"
      >
        <DragHandle />
      </div>

      <!-- Content -->
      <div class="flex-1 min-w-0">
        <div class="flex flex-col ml-3.5">
          <!-- Training Plan Name -->
          <div class="flex items-center gap-1.5 mb-1">
            <div v-if="isEditing" class="flex-1">
              <AppInput
                v-model="editName"
                @click.stop
                @keydown.enter="handleSave"
                @keydown.escape="isEditing = false"
                size="md"
                background="main-50"
                class="w-full text-base font-medium"
                placeholder="Training plan name"
              />
            </div>
            <h3 v-else class="text-base font-medium text-primary truncate">
              {{ trainingPlan.name }}
            </h3>
          </div>

          <!-- Note/Description -->
          <div v-if="isEditing" class="mt-1">
            <AppTextarea
              v-model="editNote"
              @click.stop
              @keydown.escape="isEditing = false"
              size="sm"
              background="main-50"
              resize="none"
              :rows="2"
              class="w-full text-sm text-secondary"
              placeholder="Add description..."
            />
          </div>
          <p v-else class="text-muted text-sm truncate">
            {{ trainingPlan.note || 'No description' }}
          </p>
        </div>
        <!-- Stats Row -->
        <div class="flex items-center gap-4 mt-2 ml-3.5">
          <!-- Days Count -->
          <div class="flex items-center gap-1">
            <div class="w-1 h-1 bg-accent-secondary-stats rounded-full"></div>
            <span class="text-sm font-medium text-accent-secondary-stats">
              {{ (trainingPlan.exerciseDays || []).length }}
            </span>
            <span class="text-xs text-subtle">
              {{ (trainingPlan.exerciseDays || []).length === 1 ? 'day' : 'days' }}
            </span>
          </div>

          <!-- Exercises Count -->
          <div class="flex items-center gap-1">
            <div class="w-1 h-1 bg-accent-stats rounded-full"></div>
            <span class="text-sm font-medium text-accent-stats">
              {{ (trainingPlan.exerciseDays || []).flatMap((day) => day.exercises || []).length }}
            </span>
            <span class="text-xs text-subtle">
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
          class="w-8 h-10 flex items-center justify-center text-muted hover:text-secondary hover:bg-hover rounded-md transition-all duration-200"
        >
          <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path
              d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"
            />
          </svg>
        </button>

        <!-- Edit Actions -->
        <div v-if="isEditing" class="flex gap-2">
          <AppButton @click.stop="handleSave" variant="primary" intent="default" class="text-sm">
            Save
          </AppButton>
          <AppButton
            @click.stop="isEditing = false"
            variant="secondary"
            intent="neutral"
            class="text-sm"
          >
            Cancel
          </AppButton>
        </div>
      </div>
    </div>

    <!-- Progress bar -->
    <div class="h-0.5 bg-elevated rounded-full overflow-hidden">
      <div
        class="h-full bg-accent-stats transition-all duration-500"
        :style="{ width: planFillPercent + '%' }"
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
    @delete-training-plan="emit('delete-training-plan', trainingPlan.id)"
  />
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { ref, computed } from 'vue'
import type { TrainingPlan } from '@/models/TrainingPlanModel.ts'
import DragHandle from '@/components/ui/base/DragHandle.vue'
import AppButton from '@/components/ui/base/AppButton.vue'
import AppInput from '@/components/ui/base/AppInput.vue'
import AppTextarea from '@/components/ui/base/AppTextarea.vue'
import TrainingPlanActions from './TrainingPlanActions.vue'
import { useFlashStore } from '@/stores/flashStore.ts'
import { usePopupStore } from '@/stores/popupStore.ts'
import { useTrainingPlan } from '@/composables/domain/useTrainingPlan'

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
  isReorderMode?: boolean
  class?: string
}

// ======================
// PROPS & MODELS
// ======================
const trainingPlan = defineModel('trainingPlan', {
  type: Object as () => TrainingPlan,
  required: true,
})
const props = defineProps<Props>()

// ======================
// EMITS
// ======================
const emit = defineEmits<{
  click: []
  edit: []
  'delete-training-plan': [trainingPlanId: string | number]
  save: [updatedPlan: Partial<TrainingPlan>]
  'reorder-mode': [enable: boolean]
  'edit-days': [trainingPlanId: number]
}>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const flashStore = useFlashStore()
const popupStore = usePopupStore()
const { updateTrainingPlan } = useTrainingPlan()

// ======================
// COMPUTED
// ======================
const popupId = computed(() => `training-plan-actions-${trainingPlan.value.id}`)

const planFillPercent = computed(() => {
  const days = (trainingPlan.value.exerciseDays || []).length
  const exercises = (trainingPlan.value.exerciseDays || []).flatMap((d) => d.exercises || []).length
  return Math.min(days * 10 + exercises * 3, 100)
})

// ======================
// REACTIVE STATE
// ======================
const isEditing = ref<boolean>(false)
const editName = ref<string>('')
const editNote = ref<string>('')
const menuButton = ref<HTMLElement | null>(null)

// ======================
// METHODS
// ======================
const handleEditTrainingPlan = () => {
  editName.value = trainingPlan.value.name
  editNote.value = trainingPlan.value.note || ''
  isEditing.value = true
}

const handleSave = async () => {
  if (!editName.value.trim()) {
    flashStore.error('Training plan name is required')
    return
  }

  await updateTrainingPlan(
    {
      id: trainingPlan.value.id,
      name: editName.value.trim(),
      note: editNote.value.trim(),
    },
    () => {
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

const reorderPlans = () => {
  emit('reorder-mode', true)
}
</script>
