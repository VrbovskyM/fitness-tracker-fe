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
              class="flex items-center gap-3 p-3 bg-gray-800/40 rounded-lg border border-gray-700/50 transition-all"
            >
              <!-- Drag Handle -->
              <div
                class="drag-handle cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-300 flex-shrink-0"
              >
                <DragHandle />
              </div>

              <!-- Day Name Input with Exercise Count Badge -->
              <div class="flex-1 relative">
                <input
                  v-model="element.name"
                  class="w-full bg-gray-700 text-white rounded-lg px-3 py-2 pr-16 border border-gray-600 focus:border-blue-500 focus:outline-none"
                  :placeholder="`Day ${index + 1}`"
                />
                <div
                  class="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-0.5 bg-gray-600 text-gray-300 rounded text-xs font-medium"
                >
                  {{ element.exercises.length }}
                </div>
              </div>

              <!-- Trash Icon - Fixed Size -->
              <button
                @click="popDay(element.id)"
                class="flex-shrink-0 w-8 h-8 flex items-center justify-center text-red-400 hover:text-red-300 hover:bg-red-500/20 rounded-lg transition-colors"
              >
                <TrashIcon class-name="w-5 h-5" />
              </button>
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
          class="flex-1 px-4 py-2 text-gray-400 hover:text-white border border-gray-600 hover:border-gray-500 rounded-lg transition-colors"
        >
          Cancel
        </button>
        <button
          @click="handleSave"
          class="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
        >
          Save Changes
        </button>
      </div>
    </div>
  </Modal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import draggable from 'vuedraggable'
import Modal from '@/components/ui/interaction/Modal.vue'
import DragHandle from '@/components/ui/base/DragHandle.vue'
import { useModalStore } from '@/stores/modalStore.ts'
import { ExerciseDayService } from '@/services/ExerciseDayService.ts'
import type { ExerciseDay } from '@/models/ExerciseDayModel.ts'
import TrashIcon from '../../icons/TrashIcon.vue'
import type { TrainingPlan } from '@/models/TrainingPlanModel'
import { handleAsync } from '@/utils/handleAsync'
// ===== COMPOSABLES & SERVICES =====
const modalStore = useModalStore()
const exerciseDayService = new ExerciseDayService()

// ===== PROPS =====
interface Props {
  trainingPlan: TrainingPlan | null
}

const props = defineProps<Props>()
// ===== REACTIVE STATE =====
const localDays = ref<ExerciseDay[]>([])

// ===== WATCHERS =====
watch(
  () => props.trainingPlan?.exerciseDays ?? [],
  (newDays) => {
    if (newDays) localDays.value = [...newDays]
  },
  { immediate: true },
)
// ===== METHODS =====

const handleSave = async () => {
  await handleAsync(
    async () => {
      // Update order property based on new positions
      const updatedDays = localDays.value.map((day, index) => ({
        ...day,
        order: index + 1, // Order should start from 1, not 0
      }))

      await exerciseDayService.bulkUpdate(updatedDays)

      // Delete removed days
      const deletedDays = props.trainingPlan!.exerciseDays!.filter(
        (day) => !localDays.value.find((d) => d.id === day.id),
      )
      if (deletedDays.length > 0) {
        await Promise.all(deletedDays.map((day) => exerciseDayService.delete(day.id)))
      }

      modalStore.close('edit-exercise-days')
    },
    {
      successMessage: 'Exercise days updated successfully!',
      errorMessage: 'Failed to save exercise days. Please try again.',
    },
  )
}

const popDay = (id: number) => {
  localDays.value = localDays.value.filter((day) => day.id !== id)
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
