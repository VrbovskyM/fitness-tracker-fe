<template>
  <Modal modal-id="delete-exercise" modal-class="max-w-md w-full mx-4">
    <!-- Header -->
    <div class="flex items-center gap-3 mb-4">
      <div class="w-10 h-10 bg-red-600/20 rounded-md flex items-center justify-center">
        <TrashIcon class="w-5 h-5 text-red-400" />
      </div>
      <div>
        <h3 class="text-lg font-semibold text-white">Delete Exercise</h3>
      </div>
    </div>

    <!-- Confirmation text -->
    <div class="mb-6">
      <p class="text-gray-300 text-sm mb-2">
        All sets and exercise data associated with this exercise will be permanently deleted.
      </p>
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
        @click="modalStore.close('delete-exercise')"
        class="flex-1 px-4 py-2.5 bg-gray-700/50 hover:bg-gray-600/50 text-white text-sm font-medium rounded-md border border-gray-600/50 hover:border-gray-500/50 transition-all duration-200"
      >
        Cancel
      </button>
      <button
        @click="handleDeleteExercise"
        class="flex-1 px-4 py-2.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white text-sm font-medium rounded-md transition-all duration-200 hover:shadow-md flex items-center justify-center gap-2"
      >
        <TrashIcon class="w-4 h-4" />
        Delete
      </button>
    </div>
  </Modal>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import type { Exercise } from '@/models/ExerciseModel'
import { useModalStore } from '@/stores/modalStore'
import { useExercise } from '@/composables/domain/useExercise'
import Modal from '@/components/ui/interaction/Modal.vue'
import TrashIcon from '@/components/icons/TrashIcon.vue'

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
// EMITS
// ======================
const emit = defineEmits<{
  'pop-exercise': [exerciseId: number]
}>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const modalStore = useModalStore()
const { deleteExercise } = useExercise()

// ======================
// METHODS
// ======================
async function handleDeleteExercise(): Promise<void> {
  if (!props.exercise) return

  await deleteExercise(props.exercise, (exerciseId) => {
    emit('pop-exercise', exerciseId)
  })

  modalStore.close('delete-exercise')
}
</script>
