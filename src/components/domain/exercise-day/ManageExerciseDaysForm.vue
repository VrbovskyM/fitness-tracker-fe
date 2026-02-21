<template>
  <Modal :modal-id="'edit-exercise-days'" modal-class="max-w-2xl w-full mx-4">
    <div class="space-y-6">
      <!-- Header -->
      <div class="text-center">
        <h2 class="text-xl font-semibold text-white mb-2">Edit Exercise Days</h2>
        <p class="text-gray-400 text-sm">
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
              class="bg-gray-800/40 rounded-md border border-gray-700/50 transition-all"
              :class="{ 'border-red-500/50': pendingDelete === element.id }"
            >
              <!-- Main Day Row -->
              <div class="flex items-center gap-3 p-3">
                <!-- Drag Handle -->
                <div
                  class="drag-handle cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-300 flex-shrink-0"
                  :class="{ 'opacity-50 pointer-events-none': pendingDelete === element.id }"
                >
                  <DragHandle />
                </div>

                <!-- Day Name Input with Exercise Count Badge -->
                <div class="flex-1 relative">
                  <input
                    v-model="element.name"
                    :disabled="pendingDelete === element.id"
                    class="w-full bg-gray-700 text-white rounded-md px-3 py-2 pr-16 border border-gray-600 focus:border-blue-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                    :placeholder="`Day ${index + 1}`"
                  />
                  <div
                    class="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-0.5 bg-gray-600 text-gray-300 rounded-md text-xs font-medium"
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
                      ? 'text-gray-400 hover:text-gray-300 hover:bg-gray-500/20'
                      : 'text-red-400 hover:text-red-300 hover:bg-red-500/20'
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

              <!-- Delete Confirmation Section -->
              <div
                v-if="pendingDelete === element.id"
                class="border-t border-gray-700/50 p-4 bg-gray-800/60"
              >
                <div class="space-y-4">
                  <!-- Deletion Options -->
                  <div class="space-y-2">
                    <!-- Preserve Exercises Option -->
                    <label
                      class="relative flex items-start gap-3 p-3 bg-gradient-to-br from-blue-600/10 to-blue-700/5 rounded-md border border-blue-600/20 cursor-pointer hover:border-blue-500/40 transition-all duration-200"
                    >
                      <input
                        type="radio"
                        :name="`delete-option-${element.id}`"
                        value="day-only"
                        v-model="deleteOptions"
                        class="mt-0.5 text-blue-500 bg-gray-900 border-gray-600 focus:ring-blue-500 focus:ring-2"
                      />
                      <div class="flex-1">
                        <div class="text-white font-medium text-sm mb-1">Preserve Exercises</div>
                        <div class="text-gray-400 text-xs">
                          Remove day but keep all {{ element.exercises.length }} exercises
                          unassigned
                        </div>
                      </div>
                      <div
                        class="w-6 h-6 bg-blue-600/20 rounded-md flex items-center justify-center"
                      >
                        <svg
                          class="w-3 h-3 text-blue-400"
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
                      class="relative flex items-start gap-3 p-3 bg-gradient-to-br from-red-600/10 to-red-700/5 rounded-md border border-red-600/20 cursor-pointer hover:border-red-500/40 transition-all duration-200"
                    >
                      <input
                        type="radio"
                        :name="`delete-option-${element.id}`"
                        value="day-and-exercises"
                        v-model="deleteOptions"
                        class="mt-0.5 text-red-500 bg-gray-900 border-gray-600 focus:ring-red-500 focus:ring-2"
                      />
                      <div class="flex-1">
                        <div class="text-white font-medium text-sm mb-1">
                          Delete Day & All Exercises
                        </div>
                        <div class="text-gray-400 text-xs">
                          Permanently remove day and all {{ element.exercises.length }} exercises
                        </div>
                      </div>
                      <div
                        class="w-6 h-6 bg-red-600/20 rounded-md flex items-center justify-center"
                      >
                        <TrashIcon class="w-3 h-3 text-red-400" />
                      </div>
                    </label>
                  </div>

                  <!-- Confirmation Actions -->
                  <div class="flex gap-2">
                    <button
                      @click="cancelDelete"
                      class="flex-1 px-3 py-2 bg-gray-700/50 hover:bg-gray-600/50 text-white text-xs font-medium rounded-md border border-gray-600/50 hover:border-gray-500/50 transition-all duration-200"
                    >
                      Cancel
                    </button>
                    <button
                      @click="confirmDelete(element)"
                      :disabled="!deleteOptions"
                      class="flex-1 px-3 py-2 rounded-md text-xs font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                      :class="
                        deleteOptions === 'day-and-exercises'
                          ? 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white'
                          : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white'
                      "
                    >
                      <span v-if="deleteOptions === 'day-and-exercises'">Delete All Now</span>
                      <span v-else-if="deleteOptions === 'day-only'">Delete Day Now</span>
                      <span v-else>Select Option</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </draggable>
      </div>

      <!-- Empty State -->
      <div v-if="localDays.length === 0" class="text-center py-8">
        <div class="text-4xl mb-2 opacity-50">📅</div>
        <p class="text-gray-400">No exercise days found</p>
      </div>

      <!-- Actions -->
      <div class="flex gap-3 pt-4 border-t border-gray-700">
        <button
          @click="modalStore.close('edit-exercise-days')"
          class="flex-1 px-4 py-2 text-gray-400 hover:text-white border border-gray-600 hover:border-gray-500 rounded-md transition-colors"
        >
          Cancel
        </button>
        <button
          @click="handleSave"
          :disabled="localDays.length === 0 || pendingDelete !== null"
          class="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Save Changes
        </button>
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
  background: #374151;
  border: 2px dashed #3b82f6;
}

.chosen {
  transform: scale(1.02);
  box-shadow: 0 5px 15px rgba(59, 130, 246, 0.3);
}

.drag {
  transform: rotate(2deg);
  opacity: 0.8;
}
</style>
