<template>
  <Modal :modal-id="'create-training-plan'" modal-class="w-full max-w-md mx-4">
    <div class="space-y-6">
      <div>
        <h2 class="text-xl font-semibold text-white mb-2">Create Training Plan</h2>
        <p class="text-gray-400 text-sm">Add a new training plan to organize your workouts</p>
      </div>

      <form class="space-y-4">
        <!-- Name Input -->
        <div>
          <label for="planName" class="block text-sm font-medium text-gray-300 mb-2">
            Training Plan Name *
          </label>
          <input
            v-model="formData.name"
            type="text"
            id="planName"
            required
            class="w-full text-white bg-gray-700 border border-gray-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., Upper Body Strength"
          />
        </div>

        <!-- Note Input -->
        <div>
          <label for="planNote" class="block text-sm font-medium text-gray-300 mb-2">
            Description
          </label>
          <textarea
            v-model="formData.note"
            id="planNote"
            rows="3"
            class="w-full text-white bg-gray-700 border border-gray-600 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            placeholder="Brief description of this training plan..."
          ></textarea>
        </div>

        <!-- Form Actions -->
        <div class="flex gap-3 pt-4">
          <button
            type="button"
            @click="modalStore.close('create-training-plan')"
            class="flex-1 px-4 py-2 text-gray-400 bg-gray-700 hover:bg-gray-600 border border-gray-600 rounded-md transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            :disabled="!formData.name.trim()"
            @click="saveTrainingPlan()"
            class="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-md transition-colors"
          >
            Create Plan
          </button>
        </div>
      </form>
    </div>
  </Modal>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { ref, inject } from 'vue'
import type { TrainingPlan } from '@/models/TrainingPlanModel.ts'
import { useModalStore } from '@/stores/modalStore.ts'
import { useTrainingPlan } from '@/composables/domain/useTrainingPlan'
import Modal from '@/components/ui/interaction/Modal.vue'

// ======================
// TYPES & INTERFACES
// ======================
interface FormData {
  name: string
  note: string
}

// ======================
// EMITS
// ======================
const emit = defineEmits<{
  'push-training-plan': [trainingPlan: TrainingPlan]
}>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const modalStore = useModalStore()
const { createTrainingPlan } = useTrainingPlan()

// ======================
// PROVIDE / INJECT
// ======================
const trainingPlans = inject<TrainingPlan[]>('trainingPlans') as TrainingPlan[]

// ======================
// REACTIVE STATE
// ======================
const formData = ref<FormData>({
  name: '',
  note: '',
})

// ======================
// METHODS
// ======================
const saveTrainingPlan = async () => {
  if (!formData.value.name.trim()) return

  const data: Partial<TrainingPlan> = {
    name: formData.value.name.trim(),
    note: formData.value.note.trim(),
    order: Number(trainingPlans.length + 1),
  }

  await createTrainingPlan(
    data,
    (createdPlan) => {
      formData.value = { name: '', note: '' }
      emit('push-training-plan', createdPlan)
      modalStore.close('create-training-plan')
    },
    {
      successMessage: 'Training plan created successfully',
      errorMessage: 'Failed to create training plan',
    },
  )
}
</script>
