<template>
  <Modal
    :modal-id="modalId ? modalId : 'delete-exercise-template'"
    modal-class="max-w-md w-full mx-4"
  >
    <!-- Header -->
    <div class="flex items-center gap-3 mb-4">
      <div class="w-10 h-10 bg-red-600/20 rounded-md flex items-center justify-center">
        <TrashIcon class="w-5 h-5 text-red-400" />
      </div>
      <div>
        <h3 class="text-lg font-semibold text-white">Delete Exercise Template</h3>
      </div>
    </div>

    <!-- Confirmation text -->
    <div class="mb-6">
      <p class="text-gray-300 text-sm mb-2">
        Will only be deleted if it is not assigned to any exercise.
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
        @click="modalStore.close(props.modalId ? props.modalId : 'delete-exercise-template')"
        class="flex-1 px-4 py-2.5 bg-gray-700/50 hover:bg-gray-600/50 text-white text-sm font-medium rounded-md border border-gray-600/50 hover:border-gray-500/50 transition-all duration-200"
      >
        Cancel
      </button>
      <button
        @click="handleDeleteExerciseTemplate"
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
import { ExerciseTemplate } from '@/models/ExerciseTemplateModel.ts'
import { ExerciseTemplateService } from '@/services/ExerciseTemplateService.ts'
import { useModalStore } from '@/stores/modalStore.ts'
import { handleAsync } from '@/utils/handleAsync.ts'
import Modal from '@/components/ui/interaction/Modal.vue'
import TrashIcon from '@/components/icons/TrashIcon.vue'

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  exerciseTemplate: ExerciseTemplate | null
  modalId?: string
}

// ======================
// PROPS
// ======================
const props = defineProps<Props>()

// ======================
// EMITS
// ======================
const emit = defineEmits<{
  'pop-exercise-template': [exerciseTemplateId: number]
}>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const modalStore = useModalStore()

// ======================
// METHODS
// ======================
async function handleDeleteExerciseTemplate(): Promise<void> {
  console.log('Deleting exercise template:', props.exerciseTemplate)
  if (!props.exerciseTemplate) {
    console.log('No exercise template to delete')
    return
  }

  await handleAsync(
    async () => {
      const exerciseTemplateService = new ExerciseTemplateService()
      await exerciseTemplateService.delete(props.exerciseTemplate!.id)
      emit('pop-exercise-template', props.exerciseTemplate!.id)
    },
    {
      errorMessage: 'Failed to delete exercise template',
      successMessage: 'Exercise template deleted successfully',
    },
  )
  modalStore.close(props.modalId ? props.modalId : 'delete-exercise-template')
}
</script>
