<template>
  <Modal :modal-id="'edit-exercise-days'" modal-class="max-w-2xl w-full mx-4">
    <div class="space-y-6">
      <!-- Header -->
      <div class="text-center">
        <h2 class="text-xl font-semibold text-primary mb-2">Edit Exercise Days</h2>
        <p class="text-muted text-sm">
          Reorder and rename days for "{{ props.trainingPlan?.name ?? 'Unnamed Plan' }}"
        </p>
      </div>

      <!-- Days List -->
      <div class="space-y-3">
        <draggable
          v-model="localDays"
          item-key="id"
          handle=".drag-handle"
          ghost-class="ghost"
          chosen-class="chosen"
          drag-class="drag"
          class="space-y-3"
        >
          <template #item="{ element, index }">
            <div
              class="bg-surface rounded-md border border-muted transition-all"
              :class="{ 'border-danger-subtle': pendingDelete === element.id }"
            >
              <!-- Main Day Row -->
              <div class="flex items-center gap-3 px-3 py-1">
                <!-- Drag Handle -->
                <div
                  class="drag-handle cursor-grab active:cursor-grabbing text-muted hover:text-secondary flex-shrink-0"
                  :class="{ 'opacity-50 pointer-events-none': pendingDelete === element.id }"
                >
                  <DragHandle />
                </div>

                <!-- Day Name Input with Exercise Count Badge -->
                <div class="flex-1 relative">
                  <AppInput
                    v-model="element.name"
                    :disabled="pendingDelete === element.id"
                    size="md"
                    background="surface"
                    border-style="none"
                    class="w-full pr-16"
                    :placeholder="`Day ${index + 1}`"
                  />
                  <div
                    class="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-0.5 bg-surface text-muted rounded-md text-xs font-medium border border-subtle"
                  >
                    {{ element.exercises.length }}
                  </div>
                </div>

                <!-- Trash Icon - Fixed Size -->
                <button
                  @click="toggleDeleteConfirmation(element.id)"
                  class="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-md transition-colors"
                  :class="
                    pendingDelete === element.id
                      ? 'text-muted hover:text-secondary hover:bg-hover'
                      : 'text-danger-text hover:text-danger-hover hover:bg-danger-muted'
                  "
                >
                  <TrashIcon v-if="pendingDelete !== element.id" class-name="w-5 h-5" />
                  <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              <!-- Weekday Chips -->
              <div class="flex items-center gap-2 px-3 pb-2">
                <div class="flex gap-1 flex-1">
                  <button
                    v-for="day in WEEK_DAYS"
                    :key="day.value"
                    type="button"
                    :disabled="pendingDelete === element.id"
                    @click="toggleWeekDay(element, day.value)"
                    class="flex-1 py-1 rounded text-xs font-medium transition-colors border"
                    :class="
                      element.weekDays?.includes(day.value)
                        ? 'bg-accent text-on-accent border-accent'
                        : 'bg-surface text-muted border-subtle hover:border-default hover:text-secondary disabled:opacity-40 disabled:pointer-events-none'
                    "
                  >
                    {{ day.label }}
                  </button>
                </div>
              </div>

              <!-- Delete Confirmation Section -->
              <div v-if="pendingDelete === element.id" class="border-t border-muted p-4 bg-surface">
                <div class="space-y-4">
                  <!-- Deletion Options -->
                  <div class="space-y-2">
                    <!-- Preserve Exercises Option -->
                    <label
                      class="relative flex items-start gap-3 p-3 bg-accent-muted rounded-md border border-accent-subtle cursor-pointer hover:border-accent transition-all duration-200"
                    >
                      <input
                        type="radio"
                        :name="`delete-option-${element.id}`"
                        value="day-only"
                        v-model="deleteOptions"
                        class="mt-0.5 text-accent bg-main border-default focus:ring-accent focus:ring-2 cursor-pointer"
                      />
                      <div class="flex-1">
                        <div class="text-primary font-medium text-sm mb-1">Preserve Exercises</div>
                        <div class="text-muted text-xs">
                          Remove day but keep all {{ element.exercises.length }} exercises
                          unassigned
                        </div>
                      </div>
                      <div
                        class="w-6 h-6 bg-accent-subtle rounded-md flex items-center justify-center"
                      >
                        <svg
                          class="w-3 h-3 text-accent-stats"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke-width="2"
                            d="M4 7v10c0 2.21 1.79 4 4 4h8c0-2.21-1.79-4-4-4H8c-2.21 0-4-1.79-4-4z"
                          ></path>
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke-width="2"
                            d="M9 9h6v6H9z"
                          ></path>
                        </svg>
                      </div>
                    </label>

                    <!-- Delete All Option -->
                    <label
                      class="relative flex items-start gap-3 p-3 bg-danger-muted rounded-md border border-danger-subtle cursor-pointer hover:border-danger transition-all duration-200"
                    >
                      <input
                        type="radio"
                        :name="`delete-option-${element.id}`"
                        value="day-and-exercises"
                        v-model="deleteOptions"
                        class="mt-0.5 text-danger bg-main border-default focus:ring-danger focus:ring-2 cursor-pointer"
                      />
                      <div class="flex-1">
                        <div class="text-primary font-medium text-sm mb-1">
                          Delete Day & All Exercises
                        </div>
                        <div class="text-muted text-xs">
                          Permanently remove day and all {{ element.exercises.length }} exercises
                        </div>
                      </div>
                      <div
                        class="w-6 h-6 bg-danger-muted rounded-md flex items-center justify-center"
                      >
                        <TrashIcon class-name="w-5 h-5 text-danger-text" />
                      </div>
                    </label>
                  </div>

                  <!-- Confirmation Actions -->
                  <div class="flex gap-2">
                    <AppButton
                      @click="cancelDelete"
                      variant="secondary"
                      intent="neutral"
                      class="flex-1 text-xs"
                    >
                      Cancel
                    </AppButton>
                    <AppButton
                      @click="confirmDelete(element)"
                      :disabled="!deleteOptions"
                      :variant="'primary'"
                      :intent="deleteOptions === 'day-and-exercises' ? 'danger' : 'default'"
                      class="flex-1 text-xs"
                    >
                      <span v-if="deleteOptions === 'day-and-exercises'">Delete All Now</span>
                      <span v-else-if="deleteOptions === 'day-only'">Delete Day Now</span>
                      <span v-else>Select Option</span>
                    </AppButton>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </draggable>
      </div>

      <!-- Empty State -->
      <div v-if="localDays.length === 0" class="text-center py-8">
        <div class="text-4xl mb-2 text-muted opacity-50">📅</div>
        <p class="text-muted">No exercise days found</p>
      </div>

      <!-- Actions -->
      <div class="flex gap-3 pt-4 border-t border-muted">
        <AppButton
          @click="modalStore.close('edit-exercise-days')"
          variant="secondary"
          intent="neutral"
          class="flex-1"
        >
          Cancel
        </AppButton>
        <AppButton
          @click="handleSave"
          :disabled="localDays.length === 0 || pendingDelete !== null"
          variant="primary"
          intent="default"
          class="flex-1"
        >
          Save Changes
        </AppButton>
      </div>
    </div>
  </Modal>
</template>
<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { ref, watch } from 'vue'
import draggable from 'vuedraggable'
import Modal from '@/components/ui/interaction/Modal.vue'
import DragHandle from '@/components/ui/base/DragHandle.vue'
import AppButton from '@/components/ui/base/AppButton.vue'
import AppInput from '@/components/ui/base/AppInput.vue'
import { useModalStore } from '@/stores/modalStore.ts'
import type { ExerciseDay } from '@/models/ExerciseDayModel.ts'
import TrashIcon from '../../icons/TrashIcon.vue'
import type { TrainingPlan } from '@/models/TrainingPlanModel.ts'
import { useDaySelection } from '@/composables/domain/useDaySelection.ts'
import { useExerciseDay } from '@/composables/domain/useExerciseDay'

// ======================
// COMPOSABLES & SERVICES
// ======================
const modalStore = useModalStore()
const { clearActiveDay } = useDaySelection()
const { deleteExerciseDay, deleteExerciseDayWithExercises, bulkUpdateExerciseDays } =
  useExerciseDay()

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  trainingPlan: TrainingPlan | null
}

// ======================
// PROPS
// ======================
const props = defineProps<Props>()

// ======================
// EMITS
// ======================
const emit = defineEmits<{
  'exercise-days-updated': [trainingPlanId: number, days: ExerciseDay[]]
}>()

// ======================
// REACTIVE STATE
// ======================
const localDays = ref<ExerciseDay[]>([])
const pendingDelete = ref<number | null>(null)
const deleteOptions = ref<string | null>(null)

const WEEK_DAYS = [
  { label: 'Mo', value: 1 },
  { label: 'Tu', value: 2 },
  { label: 'We', value: 3 },
  { label: 'Th', value: 4 },
  { label: 'Fr', value: 5 },
  { label: 'Sa', value: 6 },
  { label: 'Su', value: 0 },
]

// ======================
// WATCHERS
// ======================
watch(
  () => props.trainingPlan?.exerciseDays ?? [],
  (newDays) => {
    if (newDays) localDays.value = [...newDays]
  },
  { immediate: true },
)

watch(
  () => modalStore.isOpen('edit-exercise-days'),
  (isOpen) => {
    if (isOpen) {
      pendingDelete.value = null
      deleteOptions.value = null
    }
  },
)

// ======================
// METHODS
// ======================
const toggleWeekDay = (day: ExerciseDay, value: number) => {
  if (!day.weekDays) day.weekDays = []
  const index = day.weekDays.indexOf(value)
  if (index === -1) {
    day.weekDays.push(value)
  } else {
    day.weekDays.splice(index, 1)
  }
}

const toggleDeleteConfirmation = (dayId: number) => {
  if (pendingDelete.value === dayId) {
    cancelDelete()
  } else {
    pendingDelete.value = dayId
    deleteOptions.value = null
  }
}

const cancelDelete = () => {
  pendingDelete.value = null
  deleteOptions.value = null
}

const confirmDelete = async (day: ExerciseDay) => {
  const dayToDelete = localDays.value.find((d) => d.id === day.id)
  if (!dayToDelete) return

  const isDeleteAll = deleteOptions.value === 'day-and-exercises'

  if (isDeleteAll) {
    await deleteExerciseDayWithExercises(
      day.id,
      () => {
        localDays.value = localDays.value.filter((d) => d.id !== day.id)
        cancelDelete()
        clearActiveDay(day.trainingPlanId)
        emit('exercise-days-updated', props.trainingPlan!.id, localDays.value)
      },
      {
        successMessage: 'Day and exercises deleted successfully!',
        errorMessage: 'Failed to delete day. Please try again.',
      },
    )
  } else {
    await deleteExerciseDay(
      day.id,
      () => {
        localDays.value = localDays.value.filter((d) => d.id !== day.id)
        cancelDelete()
        clearActiveDay(day.trainingPlanId)
        emit('exercise-days-updated', props.trainingPlan!.id, localDays.value)
      },
      {
        successMessage: 'Day deleted successfully!',
        errorMessage: 'Failed to delete day. Please try again.',
      },
    )
  }
}

const handleSave = async () => {
  const updatedDays = localDays.value.map((day, index) => ({
    ...day,
    order: index + 1,
  }))

  await bulkUpdateExerciseDays(
    updatedDays,
    () => {
      modalStore.close('edit-exercise-days')
    },
    {
      successMessage: 'Exercise days updated successfully!',
      errorMessage: 'Failed to save exercise days. Please try again.',
    },
  )
}
</script>

<style scoped>
.ghost {
  opacity: 0.5;
  background: var(--surface-elevated);
  border: 2px dashed var(--accent-primary);
}

.chosen {
  transform: scale(1.02);
  box-shadow: 0 5px 15px var(--shadow-color-accent);
}

.drag {
  transform: rotate(2deg);
  opacity: 0.8;
}
</style>
