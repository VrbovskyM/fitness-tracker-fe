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
            autofocus
            v-model="dayName"
            type="text"
            required
            size="md"
            background="main-50"
            class="w-full"
            placeholder="e.g., Push Day, Pull Day, Legs..."
          />
        </FormGroup>

        <!-- Weekday Selector -->
        <FormGroup>
          <div class="flex items-baseline gap-2 mb-2">
            <FormLabel>Days of Week</FormLabel>
            <span class="text-xs text-muted"
              >Optional — enables auto-select when you open the app.</span
            >
          </div>
          <div class="flex w-full gap-1.5">
            <button
              v-for="day in WEEK_DAYS"
              :key="day.value"
              type="button"
              @click="toggleWeekDay(day.value)"
              class="flex-1 min-w-0 py-1.5 rounded-md text-xs font-medium transition-colors border"
              :class="
                selectedWeekDays.includes(day.value)
                  ? 'bg-accent text-on-accent border-accent'
                  : 'bg-surface text-muted border-subtle hover:border-default hover:text-secondary'
              "
            >
              {{ day.label }}
            </button>
          </div>
        </FormGroup>

        <!-- Form Actions -->
        <div class="flex gap-3 pt-4">
          <AppButton variant="secondary" intent="neutral" class="flex-1" @click="handleCancel">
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
const selectedWeekDays = ref<number[]>([])

// ======================
// COMPUTED
// ======================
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
// METHODS
// ======================
const toggleWeekDay = (value: number) => {
  const index = selectedWeekDays.value.indexOf(value)
  if (index === -1) {
    selectedWeekDays.value.push(value)
  } else {
    selectedWeekDays.value.splice(index, 1)
  }
}

const resetForm = () => {
  dayName.value = ''
  selectedWeekDays.value = []
}

const handleCancel = () => {
  resetForm()
  modalStore.close('create-day')
}

const createDay = async () => {
  if (!dayName.value.trim()) return

  await createExerciseDay(
    {
      name: dayName.value.trim(),
      order: props.exerciseDays.length + 1,
      trainingPlanId: Number(route.params.id),
      weekDays: selectedWeekDays.value.length > 0 ? [...selectedWeekDays.value] : undefined,
    },
    (createdDay) => {
      resetForm()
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
