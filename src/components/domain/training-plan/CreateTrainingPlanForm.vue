<template>
  <Modal :modal-id="'create-training-plan'" modal-class="w-full max-w-md mx-4">
    <div class="space-y-6">
      <FormHeader
        title="Create Training Plan"
        subtitle="Add a new training plan to organize your workouts"
      />

      <form class="space-y-4" @submit.prevent>
        <!-- Name Input -->
        <FormGroup>
          <FormLabel for="planName" required>Training Plan Name</FormLabel>
          <AppInput
            id="planName"
            autofocus
            v-model="formData.name"
            type="text"
            required
            size="md"
            background="main-50"
            class="w-full"
            placeholder="e.g., Upper Body Strength"
          />
        </FormGroup>

        <!-- Note Input -->
        <FormGroup>
          <FormLabel for="planNote">Description</FormLabel>
          <AppTextarea
            id="planNote"
            v-model="formData.note"
            :rows="3"
            size="md"
            background="main-50"
            resize="none"
            class="w-full"
            placeholder="Brief description of this training plan..."
          />
        </FormGroup>

        <!-- Form Actions -->
        <div class="flex gap-3 pt-4">
          <AppButton
            variant="secondary"
            intent="neutral"
            class="flex-1"
            @click="modalStore.close('create-training-plan')"
          >
            Cancel
          </AppButton>
          <AppButton
            variant="primary"
            intent="default"
            class="flex-1"
            :disabled="!formData.name.trim()"
            @click="saveTrainingPlan()"
          >
            Create Plan
          </AppButton>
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
import AppButton from '@/components/ui/base/AppButton.vue'
import AppInput from '@/components/ui/base/AppInput.vue'
import AppTextarea from '@/components/ui/base/AppTextarea.vue'
import FormHeader from '@/components/ui/form/FormHeader.vue'
import FormLabel from '@/components/ui/form/FormLabel.vue'
import FormGroup from '@/components/ui/form/FormGroup.vue'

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
