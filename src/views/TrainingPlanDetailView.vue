<template>
  <div class="h-full flex flex-col">
    <!-- Days Navigation (Horizontal) - Fixed -->
    <DaysNavigation :days="exerciseDays" />

    <!-- Exercises List -->
    <div class="overflow-y-auto flex-1 mt-5">
      <div v-if="exercises.length > 0 && activeDayId" class="space-y-3">
        <!-- Reorder Mode Instructions -->
        <ReorderHeader v-model:is-reorder-active="isReorderMode" />

        <draggable
          v-model="exercises"
          item-key="id"
          :disabled="!isReorderMode"
          tag="div"
          class="space-y-3"
          ghost-class="ghost-exercise"
          chosen-class="chosen-exercise"
          drag-class="drag-exercise"
        >
          <template #item="{ element, index }">
            <div class="relative">
              <ExerciseCard
                :exercise="element"
                :key="`${element.id}-${element.progressTracks?.[0]?.progressData?.[0]?.createdAt}`"
                :show-progress="getShowProgress()"
                :show-sets="getExerciseSetVisibility(element.id)"
                :is-reorder-mode="isReorderMode"
                @edit="!isReorderMode && handleEditExercise(element)"
                @remove="!isReorderMode && handleDeleteExercise(element.id)"
                @toggle-sets="!isReorderMode && handleToggleExerciseSets(element.id)"
                @change-color="!isReorderMode && handleChangeExerciseColor(element.id, $event)"
                @toggle-reorder="handleToggleReorder"
              />

              <!-- Modern divider between exercises -->
              <div
                v-if="index < exercises.length - 1"
                class="flex items-center justify-center my-6"
              >
                <div
                  class="flex-1 h-px bg-gradient-to-r from-transparent via-gray-700/50 to-transparent"
                ></div>
                <div class="mx-4 w-2 h-2 rounded-full bg-gray-700/60"></div>
                <div
                  class="flex-1 h-px bg-gradient-to-r from-transparent via-gray-700/50 to-transparent"
                ></div>
              </div>
            </div>
          </template>
        </draggable>
      </div>

      <!-- Add Exercise Button-->
      <div v-if="activeDayId" class="mt-6">
        <button
          @click="handleCreateExercise"
          :class="[
            'w-full px-4 py-3 rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2',
            getSecondaryButtonColors('purple'),
          ]"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 6v6m0 0v6m0-6h6m-6 0H6"
            />
          </svg>
          Add Exercise
        </button>
      </div>

      <!-- Empty State - No Exercises -->
      <div v-if="activeDayId && exercises.length === 0" class="text-center py-16">
        <div class="text-6xl mb-4 opacity-50">💪</div>
        <h3 class="text-lg font-semibold text-gray-400 mb-2">No exercises yet</h3>
        <p class="text-gray-500 text-sm">Add your first exercise to get started</p>
      </div>
    </div>
  </div>

  <!-- Exercise Edit Modal -->
  <CreateEditExerciseForm
    :key="editingExercise ? `edit-${editingExercise.id}` : `new-${Date.now()}`"
    :exercise="editingExercise"
    @add-exercise="addExercise"
  />
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import draggable from 'vuedraggable'
import DaysNavigation from '@/components/domain-logic/exercise-day/DaysNavigation.vue'
import ExerciseCard from '@/components/domain-logic/exercise/ExerciseCard.vue'
import ReorderHeader from '@/components/ui/interaction/ReorderHeader.vue'
import CreateEditExerciseForm from '@/components/forms/exercise/CreateEditExerciseForm.vue'
import { useTheme } from '@/composables/useTheme'
import type { Exercise } from '@/models/ExerciseModel.ts'
import type { TrainingPlan } from '@/models/TrainingPlanModel'
import { TrainingPlanService } from '@/services/TrainingPlanService'
import { useModalStore } from '@/stores/modalStore'
import { useFlashStore } from '@/stores/flashStore'
import { useDaySelection } from '@/composables/useDaySelection'
import { ExerciseService } from '@/services/ExerciseService.ts'
// Define props to handle router params
defineProps<{
  id?: string | number
}>()

const route = useRoute()
const { getSecondaryButtonColors } = useTheme()

// Reactive
const showDayProgress = ref<Record<number, boolean>>({})
const exerciseVisibility = ref<Record<number, boolean>>({})
const isReorderMode = ref<boolean>(false)
const trainingPlan = ref<TrainingPlan | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const { activeDayId, trainingPlanId, selectFirstDay } = useDaySelection()
// Modal state for exercise editing
const editingExercise = ref<Exercise | null>(null)
const modalStore = useModalStore()
const flashStore = useFlashStore()
// Computed
const exerciseDays = computed(() => trainingPlan.value?.exerciseDays || [])
const exerciseService = new ExerciseService()
// Minimal exercises proxy for vuedraggable
const exercises = computed({
  get: () =>
    trainingPlan.value?.exerciseDays?.find((day) => day.id === activeDayId.value)?.exercises || [],
  set: (newExercises: Exercise[]) => {
    const day = trainingPlan.value?.exerciseDays?.find((d) => d.id === activeDayId.value)
    if (day) day.exercises = newExercises
  },
})

const handleToggleExerciseSets = (exerciseId: number) => {
  const currentState = exerciseVisibility.value[exerciseId] ?? true
  exerciseVisibility.value[exerciseId] = !currentState
}

// Handle toggle reorder mode from ExerciseCard
const handleToggleReorder = () => {
  isReorderMode.value = !isReorderMode.value
}

// Function to determine if exercise sets should be visible
const getExerciseSetVisibility = (exerciseId: number): boolean => {
  // Get individual exercise visibility state
  const individualVisibility = exerciseVisibility.value?.[exerciseId]

  // If individual exercise visibility is explicitly set, use that
  if (individualVisibility !== undefined) {
    return individualVisibility
  }

  // Otherwise, use day-level visibility (default to true if not set)
  return activeDayId.value ? (showDayProgress.value[activeDayId.value] ?? true) : true
}

// Function to get show progress state
const getShowProgress = () => {
  return activeDayId.value ? (showDayProgress.value[activeDayId.value] ?? true) : true
}

const handleCreateExercise = () => {
  editingExercise.value = null
  modalStore.open('create-edit-exercise')
}

const handleEditExercise = (exercise: Exercise) => {
  editingExercise.value = exercise
  modalStore.open('create-edit-exercise')
}

const handleDeleteExercise = (exerciseId: number) => {
  trainingPlan.value?.exerciseDays?.forEach((day) => {
    day.exercises = day.exercises?.filter((ex) => ex.id !== exerciseId)
  })
}

const handleChangeExerciseColor = (exerciseId: number, color: string) => {
  console.log('TrainingPlanDetailView: Changing color for exercise:', exerciseId, 'to:', color)
  // Find and update the exercise color in the current exercises
  const exercise = exercises.value.find((ex: Exercise) => ex.id === exerciseId)
  if (exercise) {
    console.log(
      'TrainingPlanDetailView: Found exercise, updating color from:',
      exercise.color,
      'to:',
      color,
    )
    exercise.color = color
    // TODO: Save to API when connected
  }
}

// Fetch training plan data
const fetchTrainingPlan = async () => {
  try {
    loading.value = true

    const trainingPlanService = new TrainingPlanService()
    const plan = await trainingPlanService.getCascade(trainingPlanId)

    if (!plan) {
      error.value = 'Training plan not found'
      return
    }

    trainingPlan.value = plan
    if (activeDayId.value === null) {
      selectFirstDay()
    }
  } catch (err) {
    console.log(err)
    flashStore.error('Failed to load training plan')
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  if (!route.params.id) {
    error.value = 'Training plan ID is required'
    return
  }

  await fetchTrainingPlan()
})

// Update UI
const addExercise = (exercise: Exercise) => {
  if (!trainingPlan.value) return

  const selectedDay = trainingPlan.value.exerciseDays?.find((day) => day.id === activeDayId.value)
  if (!selectedDay) return

  if (editingExercise.value) {
    const exerciseIndex = selectedDay.exercises!.findIndex(
      (ex) => ex.id === editingExercise.value!.id,
    )
    selectedDay.exercises![exerciseIndex] = exercise
    editingExercise.value = null
    flashStore.success('Exercise updated successfully')
  } else {
    if (!selectedDay.exercises) {
      selectedDay.exercises = []
    }
    selectedDay.exercises.push(exercise)
    flashStore.success('Exercise added successfully')
  }
}

watch(isReorderMode, async (newValue, oldValue) => {
  if (oldValue && !newValue) {
    try {
      exercises.value.forEach((exercise: Exercise, index: number) => {
        exercise.order = index + 1
      })

      await exerciseService.bulkUpdate(exercises.value)
      flashStore.success('Order saved successfully!')
    } catch (error) {
      console.log('Failed to save order:', error)
      flashStore.error('Failed to save order')
    }
  }
})
</script>

<style scoped>
.ghost-exercise {
  opacity: 0.5;
  background: rgba(59, 130, 246, 0.1);
  border: 2px dashed rgba(59, 130, 246, 0.3);
}

.chosen-exercise {
  transform: rotate(2deg);
}

.drag-exercise {
  opacity: 1;
  transform: rotate(2deg);
  z-index: 1000;
}
</style>
