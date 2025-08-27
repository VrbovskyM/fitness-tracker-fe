<template>
  <div class="h-full flex flex-col">
    <!-- Days Navigation (Horizontal) - Fixed -->
    <DaysNavigation :days="exerciseDays" />

    <!-- Exercises List -->
    <div 
      ref="scrollContainer" 
      class="overflow-y-auto flex-1 mt-5"
      @scroll="handleScroll"
    >
      <div v-if="exercises.length > 0 && activeDayId" class="space-y-5">
        <!-- Reorder Mode Instructions -->
        <ReorderHeader v-model:is-reorder-active="isReorderMode" />

        <draggable
          v-model="exercises"
          item-key="id"
          :disabled="!isReorderMode"
          tag="div"
          class="space-y-5"
          ghost-class="ghost-exercise"
          chosen-class="chosen-exercise"
          drag-class="drag-exercise"
        >
          <template #item="{ element }">
            <div class="relative">
              <ExerciseCard
                :exercise="element"
                :key="`${element.id}-${element.progressTracks?.[0]?.progressData?.[0]?.createdAt}`"
                :show-progress="getShowProgress()"
                :show-sets="getExerciseVisibility(element.id)"
                :is-reorder-mode="isReorderMode"
                @edit="!isReorderMode && handleEditExercise(element)"
                @remove="!isReorderMode && handleDeleteExercise(element.id)"
                @toggle-sets="!isReorderMode && handleToggleExerciseVisibility(element.id)"
                @change-color="!isReorderMode && openColorPicker(element)"
                @toggle-reorder="handleToggleReorder"
              />
            </div>
          </template>
        </draggable>
      </div>

      <!-- Add Exercise Button-->
      <div v-if="activeDayId">
        <AppButton
          variant="secondary"
          color="purple"
          :icon="PlusIcon"
          icon-position="left"
          @click="handleCreateExercise"
          class="w-full text-sm mt-6"
        >
          Add Exercise
        </AppButton>
      </div>

      <EmptyState
        v-if="activeDayId && exercises.length === 0"
        title="No exercises yet"
        description="Add your first exercise to get started"
        size="sm"
        variant="default"
      />
    </div>
  </div>

  <!-- Exercise Edit Modal -->
  <CreateEditExerciseForm
    :key="editingExercise ? `edit-${editingExercise.id}` : `new-${Date.now()}`"
    :exercise="editingExercise"
    @push-exercise="pushExercise"
  />

  <ExerciseDelete
    :exercise="editingExercise"
    @pop-exercise="popExercise"
  />

  <ColorPickerModal :exercise="colorPickerExercise" />
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import draggable from 'vuedraggable'
import DaysNavigation from '@/components/domain-logic/exercise-day/DaysNavigation.vue'
import ExerciseCard from '@/components/domain-logic/exercise/ExerciseCard.vue'
import ReorderHeader from '@/components/ui/interaction/ReorderHeader.vue'
import CreateEditExerciseForm from '@/components/forms/exercise/CreateEditExerciseForm.vue'
import type { Exercise } from '@/models/ExerciseModel.ts'
import type { TrainingPlan } from '@/models/TrainingPlanModel'
import { TrainingPlanService } from '@/services/TrainingPlanService'
import { useModalStore } from '@/stores/modalStore'
import { useFlashStore } from '@/stores/flashStore'
import { useDaySelection } from '@/composables/useDaySelection'
import PlusIcon from '@/components/icons/PlusIcon.vue'
import { ExerciseService } from '@/services/ExerciseService.ts'
import AppButton from '@/components/ui/base/AppButton.vue'
import { handleAsync } from '@/utils/handleAsync'
import ColorPickerModal from '@/components/forms/exercise/ColorPickerModal.vue'
import EmptyState from '@/components/ui/feedback/EmptyState.vue'
import { useWorkoutStateStore } from '@/stores/workoutStateStore'

const route = useRoute()

// Reactive
const showDayProgress = ref<Record<number, boolean>>({})
const isReorderMode = ref<boolean>(false)
const trainingPlan = ref<TrainingPlan | null>(null)
const isLoading = ref(true)
const error = ref<string | null>(null)
const { activeDayId, trainingPlanId, selectFirstDay } = useDaySelection()

// Scroll tracking refs
const scrollContainer = ref<HTMLElement | null>(null)
const scrollThrottleTimer = ref<number | null>(null)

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

// Scroll handling with throttling
const handleScroll = (event: Event) => {
  console.log('Scroll event triggered!', {
    target: event.target,
    scrollTop: (event.target as HTMLElement)?.scrollTop,
    containerRef: scrollContainer.value,
    activeDayId: activeDayId.value
  })
  
  if (!activeDayId.value || !scrollContainer.value) return
  
  // Throttle scroll events to avoid too many store updates
  if (scrollThrottleTimer.value) {
    clearTimeout(scrollThrottleTimer.value)
  }
  
  scrollThrottleTimer.value = setTimeout(() => {
    if (scrollContainer.value && activeDayId.value) {
      console.log('Saving scroll position:', scrollContainer.value.scrollTop)
      workoutStateStore.setScrollPosition(activeDayId.value, scrollContainer.value.scrollTop)
    }
  }, 150) // Throttle to 150ms
}

// Restore scroll position for the current day
const restoreScrollPosition = async () => {
  if (!activeDayId.value || !scrollContainer.value) return
  
  await nextTick() // Wait for DOM to be fully rendered
  
  const savedPosition = workoutStateStore.getScrollPosition(activeDayId.value)
  if (savedPosition > 0) {
    scrollContainer.value.scrollTop = savedPosition
  }
}

const handleToggleReorder = () => {
  isReorderMode.value = !isReorderMode.value
}

const handleToggleExerciseVisibility = (exerciseId: number) => {
  if (!activeDayId.value) return
  workoutStateStore.toggleExerciseVisibility(activeDayId.value, exerciseId)
}

const getExerciseVisibility = (exerciseId: number): boolean => {
  if(activeDayId === null) return true
  return workoutStateStore.getExerciseVisibility(activeDayId.value!, exerciseId)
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

const popExercise = (exerciseId: number) => {
  trainingPlan.value?.exerciseDays?.forEach((day) => {
    day.exercises = day.exercises?.filter((ex) => ex.id !== exerciseId)
  })
  editingExercise.value = null
}

function handleDeleteExercise(exerciseId: number) {
  editingExercise.value = exercises.value.find((ex) => ex.id === exerciseId) || null
  console.log('Deleting exercise:', editingExercise.value)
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
      if (activeDayId.value === null) selectFirstDay()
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
  
  // Debug: Find the actual scrolling element
  await nextTick()
  console.log('Scroll container after mount:', {
    container: scrollContainer.value,
    containerHeight: scrollContainer.value?.offsetHeight,
    containerScrollHeight: scrollContainer.value?.scrollHeight,
    canScroll: scrollContainer.value && scrollContainer.value.scrollHeight > scrollContainer.value.offsetHeight
  })

  // Check parent containers and window for scrolling
  let currentElement = scrollContainer.value?.parentElement
  while (currentElement) {
    const hasScroll = currentElement.scrollHeight > currentElement.offsetHeight
    console.log('Parent element scroll check:', {
      element: currentElement,
      tagName: currentElement.tagName,
      className: currentElement.className,
      height: currentElement.offsetHeight,
      scrollHeight: currentElement.scrollHeight,
      hasScroll
    })
    if (hasScroll) {
      console.log('⭐ Found scrollable parent:', currentElement)
      break
    }
    currentElement = currentElement.parentElement
  }
  
  // Also check document/window scrolling
  console.log('Document scroll check:', {
    documentHeight: document.documentElement.scrollHeight,
    windowHeight: window.innerHeight,
    documentCanScroll: document.documentElement.scrollHeight > window.innerHeight
  })
  
  // Restore scroll position after everything is loaded
  await restoreScrollPosition()
})

// Clean up scroll throttle timer
onUnmounted(() => {
  if (scrollThrottleTimer.value) {
    clearTimeout(scrollThrottleTimer.value)
  }
})

// Update UI
const pushExercise = (exercise: Exercise) => {
  // Early returns for invalid state
  if (!trainingPlan.value?.exerciseDays) return

  const selectedDay = trainingPlan.value.exerciseDays.find(
    (day) => day.id === exercise.exerciseDayId,
  )
  if (!selectedDay) {
    removeExerciseFromActiveDay(exercise.id)
    return
  }

  // Ensure exercises array exists
  selectedDay.exercises ??= []

  const existingExerciseIndex = selectedDay.exercises.findIndex((ex) => ex.id === exercise.id)
  const isReassigningToNewDay = existingExerciseIndex === -1 && editingExercise.value

  if (isReassigningToNewDay) {
    // Move exercise from active day to selected day
    selectedDay.exercises.push(exercise)
    removeExerciseFromActiveDay(exercise.id)
    return
  }

  if (editingExercise.value) {
    // Update existing exercise in place
    selectedDay.exercises[existingExerciseIndex] = exercise
    editingExercise.value = null
  } else {
    // Add new exercise
    selectedDay.exercises.push(exercise)
  }
}

const removeExerciseFromActiveDay = (exerciseId: number) => {
  const activeDay = trainingPlan.value?.exerciseDays?.find((day) => day.id === activeDayId.value)
  if (activeDay?.exercises) {
    activeDay.exercises = activeDay.exercises.filter((ex) => ex.id !== exerciseId)
  }
}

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