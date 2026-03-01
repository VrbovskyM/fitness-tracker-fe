<template>
  <div class="flex flex-col">
    <!-- Days Navigation (Horizontal) - Fixed -->
    <DaysNavigation :is-loading="isLoading" :days="exerciseDays" />

    <!-- Exercises List -->
    <div class="overflow-y-auto flex-1 mt-5 min-h-0">
      <template v-if="isLoading">
        <ExerciseCardSkeleton v-for="n in 1" :key="n" />
      </template>
      <div v-if="exercises.length > 0 && activeDayId" class="space-y-5">
        <!-- Reorder Mode Instructions -->
        <ReorderHeader v-model:is-reorder-active="isReorderMode" />

        <draggable
          v-model="exercises"
          item-key="id"
          :disabled="!isReorderMode"
          class="space-y-5"
          handle=".drag-handle"
          ghost-class="ghost-exercise"
          chosen-class="chosen-exercise"
          drag-class="drag-exercise"
        >
          <template #item="{ element }">
            <div class="relative">
              <ExerciseCard
                :exercise="element"
                :key="`exercise-card-${element.id}`"
                :show-progress="getShowProgress()"
                :exercise-visibility="getExerciseVisibility(element.id)"
                :is-reorder-mode="isReorderMode"
                @edit="
                  !isReorderMode &&
                  router.push({
                    name: 'ExerciseEdit',
                    params: { id: element.id },
                    query: { trainingPlanId: trainingPlanId, exerciseDayId: activeDayId },
                  })
                "
                @remove="!isReorderMode && handleDeleteExercise(element.id)"
                @change-color="!isReorderMode && openColorPicker(element)"
                @toggle-exercise="
                  !isReorderMode && handleToggleExerciseVisibility(element.id, $event)
                "
                @toggle-reorder="isReorderMode = !isReorderMode"
              />
            </div>
          </template>
        </draggable>
      </div>

      <!-- Add Exercise Button-->
      <div v-if="activeDayId && !isReorderMode && !isLoading">
        <AppButton
          variant="secondary"
          intent="default"
          :icon="PlusIcon"
          icon-position="left"
          @click="
            router.push({
              name: 'ExerciseCreate',
              query: { trainingPlanId: trainingPlanId, exerciseDayId: activeDayId },
            })
          "
          class="w-full text-sm mt-6"
        >
          Add Exercise
        </AppButton>
      </div>

      <EmptyState
        v-if="activeDayId && exercises.length === 0 && !isLoading"
        title="No exercises yet"
        description="Add your first exercise to get started"
        size="sm"
        variant="default"
      />
    </div>
  </div>

  <!-- Exercise Edit Modal -->

  <ExerciseDelete :exercise="editingExercise" @pop-exercise="popExercise" />

  <ColorPickerModal :exercise="colorPickerExercise" />
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import draggable from 'vuedraggable'
import DaysNavigation from '@/components/domain/exercise-day/DaysNavigation.vue'
import ExerciseCard from '@/components/domain/exercise/ExerciseCard.vue'
import ReorderHeader from '@/components/ui/interaction/ReorderHeader.vue'
import type { Exercise } from '@/models/ExerciseModel.ts'
import type { TrainingPlan } from '@/models/TrainingPlanModel'
import { TrainingPlanService } from '@/services/TrainingPlanService'
import { useModalStore } from '@/stores/modalStore'
import { useFlashStore } from '@/stores/flashStore'
import { useDaySelection } from '@/composables/domain/useDaySelection.ts'
import PlusIcon from '@/components/icons/PlusIcon.vue'
import { ExerciseService } from '@/services/ExerciseService.ts'
import AppButton from '@/components/ui/base/AppButton.vue'
import { handleAsync } from '@/utils/handleAsync'
import ColorPickerModal from '@/components/domain/exercise/ColorPickerModal.vue'
import EmptyState from '@/components/ui/feedback/EmptyState.vue'
import { useWorkoutStateStore } from '@/stores/workoutStateStore'
import router from '@/router'
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const props = defineProps<{
  id?: number | string
}>()
const route = useRoute()

// Reactive
const showDayProgress = ref<Record<number, boolean>>({})
const isReorderMode = ref<boolean>(false)
const trainingPlan = ref<TrainingPlan | null>(null)
const isLoading = ref(true)
const error = ref<string | null>(null)
const { activeDayId, trainingPlanId, selectDayForToday } = useDaySelection()

// Modal state for exercise editing
const editingExercise = ref<Exercise | null>(null)
const modalStore = useModalStore()
const flashStore = useFlashStore()
const workoutStateStore = useWorkoutStateStore()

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

const handleScroll = () => {
  if (!activeDayId.value) return

  const scrollPosition = window.pageYOffset || document.documentElement.scrollTop
  workoutStateStore.setScrollPosition(activeDayId.value, scrollPosition)
}

const restoreScrollPosition = async () => {
  if (!activeDayId.value) return

  await nextTick()
  window.scrollTo({
    top: workoutStateStore.getScrollPosition(activeDayId.value),
  })
}

const handleToggleExerciseVisibility = (exerciseId: number, visibility?: boolean) => {
  if (!activeDayId.value) return
  workoutStateStore.toggleExerciseVisibility(activeDayId.value, exerciseId, visibility)
}

const getExerciseVisibility = (exerciseId: number): boolean => {
  if (activeDayId === null) return true
  return workoutStateStore.getExerciseVisibility(activeDayId.value!, exerciseId)
}

// Function to get show progress state
const getShowProgress = () => {
  return activeDayId.value ? (showDayProgress.value[activeDayId.value] ?? true) : true
}

const popExercise = (exerciseId: number) => {
  trainingPlan.value?.exerciseDays?.forEach((day) => {
    day.exercises = day.exercises?.filter((ex) => ex.id !== exerciseId)
  })
  editingExercise.value = null
}

function handleDeleteExercise(exerciseId: number) {
  editingExercise.value = exercises.value.find((ex) => ex.id === exerciseId) || null
  modalStore.open('delete-exercise')
}

const colorPickerExercise = ref<Exercise | null>(null)

function openColorPicker(exercise: Exercise) {
  colorPickerExercise.value = exercise
  modalStore.open('color-picker')
}

// Expose to template
defineExpose({ colorPickerExercise, openColorPicker })

const fetchTrainingPlan = async () => {
  await handleAsync(
    async () => {
      const trainingPlanService = new TrainingPlanService()
      const plan = await trainingPlanService.getCascade(trainingPlanId)
      if (!plan) throw new Error('Training plan not found')
      trainingPlan.value = plan
      if (activeDayId.value === null) selectDayForToday(plan.exerciseDays ?? [])
    },
    {
      isLoading,
      errorMessage: 'Failed to load training plan',
    },
  )
}

onMounted(async () => {
  if (!route.params.id) {
    error.value = 'Training plan ID is required'
    return
  }
  await fetchTrainingPlan()

  window.addEventListener('scroll', handleScroll, {
    passive: true,
    capture: false,
  })
  restoreScrollPosition()
})

// Clean up scroll throttle timer
onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})

// Watch for active day changes to restore scroll position
watch(activeDayId, async (newDayId, oldDayId) => {
  if (newDayId && newDayId !== oldDayId) {
    await restoreScrollPosition()
  }
})

watch(isReorderMode, async (newValue, oldValue) => {
  if (oldValue && !newValue) {
    try {
      exercises.value.forEach((exercise: Exercise, index: number) => {
        exercise.order = index + 1
      })

      const exercisesToUpdate = exercises.value.map((exercise) => ({
        id: exercise.id,
        order: exercise.order,
      }))
      console.log('Saving new order:', exercisesToUpdate)
      await exerciseService.bulkUpdate(exercisesToUpdate)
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
  background: var(--accent-primary-muted);
  border: 2px dashed var(--accent-primary-subtle);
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
