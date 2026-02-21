<template>
  <Modal modal-id="delete-training-plan" modal-class="max-w-2xl w-full mx-4">
    <!-- Header -->
    <div class="flex items-center gap-3 mb-4">
      <div class="w-10 h-10 bg-red-600/20 rounded-md flex items-center justify-center">
        <TrashIcon class="w-5 h-5 text-red-400" />
      </div>
      <div>
        <h3 class="text-lg font-semibold text-white">Delete Training Plan</h3>
        <p class="text-sm text-gray-400">{{ props.trainingPlanToEdit?.name }}</p>
      </div>
    </div>

    <!-- Deletion options -->
    <div class="space-y-3 mb-6">
      <!-- Option 1: Delete everything -->
      <label
        class="relative flex items-start gap-3 p-4 bg-gradient-to-br from-red-600/10 to-red-700/5 rounded-md border border-red-600/20 cursor-pointer hover:border-red-500/40 transition-all duration-200"
      >
        <input
          type="radio"
          v-model="selectedOption"
          value="deleteFullCascade"
          class="mt-1 text-red-500 bg-gray-900 border-gray-600 focus:ring-red-500 focus:ring-2"
        />
        <div class="flex-1">
          <div class="text-white font-medium text-sm mb-1">Delete Plan & All Data</div>
          <div class="text-gray-400 text-xs">
            Delete training plan, all exercise days, and all exercises permanently
          </div>
        </div>
        <div class="w-8 h-8 bg-red-600/20 rounded-md flex items-center justify-center">
          <TrashIcon class="w-4 h-4 text-red-400" />
        </div>
      </label>

      <!-- Option 2: Keep exercises -->
      <label
        class="relative flex items-start gap-3 p-4 bg-gradient-to-br from-blue-600/10 to-blue-700/5 rounded-md border border-blue-600/20 cursor-pointer hover:border-blue-500/40 transition-all duration-200"
      >
        <input
          type="radio"
          v-model="selectedOption"
          value="deleteTillExerciseDayCascade"
          class="mt-1 text-blue-500 bg-gray-900 border-gray-600 focus:ring-blue-500 focus:ring-2"
        />
        <div class="flex-1">
          <div class="text-white font-medium text-sm mb-1">Preserve Exercises</div>
          <div class="text-gray-400 text-xs">
            Delete training plan and exercise days but keep exercises
          </div>
        </div>
        <div class="w-8 h-8 bg-blue-600/20 rounded-md flex items-center justify-center">
          <svg class="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
    </div>

    <!-- Warning message -->
    <div class="bg-yellow-600/10 border border-yellow-600/30 rounded-md p-3 mb-6">
      <div class="flex items-start gap-2">
        <svg
          class="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.082 16.5c-.77.833.192 2.5 1.732 2.5z"
          ></path>
        </svg>
        <p class="text-yellow-300 text-xs">This action cannot be undone!</p>
      </div>
    </div>

    <!-- Action buttons -->
    <div class="flex gap-3">
      <button
        @click="modalStore.close('delete-training-plan')"
        class="flex-1 px-4 py-2.5 bg-gray-700/50 hover:bg-gray-600/50 text-white text-sm font-medium rounded-md border border-gray-600/50 hover:border-gray-500/50 transition-all duration-200"
      >
        Cancel
      </button>
      <button
        @click="deleteTrainingPlan"
        :disabled="!selectedOption"
        class="flex-1 px-4 py-2.5 rounded-md text-sm font-medium transition-all duration-200 hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
        :class="
          selectedOption === 'deleteFullCascade'
            ? 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white'
            : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white'
        "
      >
        <span v-if="selectedOption === 'deleteFullCascade'">Delete All</span>
        <span v-else-if="selectedOption === 'deleteTillExerciseDayCascade'"
          >Delete Plan & Days</span
        >
        <span v-else>Select Option</span>
      </button>
    </div>
  </Modal>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { ref } from 'vue'
import Modal from '@/components/ui/interaction/Modal.vue'
import { TrashIcon } from '@/components/icons'
import { useModalStore } from '@/stores/modalStore'
import type { TrainingPlan } from '@/models/TrainingPlanModel'
import { useTrainingPlan } from '@/composables/domain/useTrainingPlan'

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  trainingPlanToEdit: TrainingPlan | null
}

// ======================
// PROPS
// ======================
const props = defineProps<Props>()

// ======================
// EMITS
// ======================
const emit = defineEmits<{
  'pop-training-plan': [id: number]
}>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const modalStore = useModalStore()
const { deleteTrainingPlanFullCascade, deleteTrainingPlanTillExerciseDayCascade } =
  useTrainingPlan()

// ======================
// REACTIVE STATE
// ======================
const selectedOption = ref('')

// ======================
// METHODS
// ======================
const deleteTrainingPlan = async () => {
  if (!props.trainingPlanToEdit || props.trainingPlanToEdit.id === undefined) {
    return
  }

  const id = props.trainingPlanToEdit.id

  const onSuccess = () => {
    selectedOption.value = ''
    emit('pop-training-plan', id)
    modalStore.close('delete-training-plan')
  }

  const messages = {
    successMessage: 'Training plan deleted successfully!',
    errorMessage: 'Failed to delete training plan',
  }

  if (selectedOption.value === 'deleteFullCascade') {
    await deleteTrainingPlanFullCascade(id, onSuccess, messages)
  } else if (selectedOption.value === 'deleteTillExerciseDayCascade') {
    await deleteTrainingPlanTillExerciseDayCascade(id, onSuccess, messages)
  }
}
</script>

<style scoped>
/* Custom radio button styling */
input[type='radio']:checked {
  background-color: currentColor;
}
</style>
