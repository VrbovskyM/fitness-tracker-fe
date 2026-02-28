<template>
  <Modal modal-id="create-day" modal-class="w-full max-w-md mx-4">
    <div class="space-y-6">
      <FormHeader title="Add New Day" subtitle="Add a new training day to your workout plan" />

      <form class="space-y-4">
        <!-- Day Name Input -->
        <FormGroup>
          <FormLabel for="dayName" required>Day Name</FormLabel>
          <AppInput
            id="dayName"
            v-model="dayName"
            type="text"
            required
            size="md"
            background="main-50"
            class="w-full"
            placeholder="e.g., Push Day, Pull Day, Legs..."
          />
        </FormGroup>

        <!-- Form Actions -->
        <div class="flex gap-3 pt-4">
          <AppButton
            variant="secondary"
            intent="neutral"
            class="flex-1"
            @click="modalStore.close('create-day')"
          >
            Cancel
          </AppButton>
          <AppButton
            variant="primary"
            intent="default"
            class="flex-1"
            :disabled="!dayName.trim()"
            @click.prevent="createDay()"
          >
            Add Day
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
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import type { ExerciseDay } from '@/models/ExerciseDayModel.ts'
import { useModalStore } from '@/stores/modalStore.ts'
import { useDaySelection } from '@/composables/domain/useDaySelection.ts'
import { useExerciseDay } from '@/composables/domain/useExerciseDay'
import Modal from '@/components/ui/interaction/Modal.vue'
import AppButton from '@/components/ui/base/AppButton.vue'
import AppInput from '@/components/ui/base/AppInput.vue'
import FormHeader from '@/components/ui/form/FormHeader.vue'
import FormLabel from '@/components/ui/form/FormLabel.vue'
import FormGroup from '@/components/ui/form/FormGroup.vue'

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  exerciseDays: ExerciseDay[]
}

// ======================
// PROPS
// ======================
const props = defineProps<Props>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const route = useRoute()
const modalStore = useModalStore()
const { selectDay } = useDaySelection()
const { createExerciseDay } = useExerciseDay()

// ======================
// REACTIVE STATE
// ======================
const dayName = ref('')

// ======================
// METHODS
// ======================
const createDay = async () => {
  if (!dayName.value.trim()) return

  await createExerciseDay(
    {
      name: dayName.value.trim(),
      order: props.exerciseDays.length + 1,
      trainingPlanId: Number(route.params.id),
    },
    (createdDay) => {
      dayName.value = ''
      selectDay(createdDay.id)
      props.exerciseDays.push(createdDay)
      modalStore.close('create-day')
    },
    {
      successMessage: 'Day added successfully!',
      errorMessage: 'Failed to add day.',
    },
  )
}
</script>
