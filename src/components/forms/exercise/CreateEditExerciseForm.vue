<template>
  <Modal
    :modal-id="'create-edit-exercise'"
    :fullScreen="true"
    :title="props.exercise ? 'Edit Exercise' : 'Create Exercise'"
    :subtitle="
      props.exercise ? `Editing: ${props.exercise?.exerciseTemplate?.name ?? 'No name'}` : ''
    "
    modal-class="w-screen max-w-none max-h-none m-0 rounded-none no-scrollbar"
  >
    <div class="flex flex-col bg-gray-900">
      <!-- Clean Header -->
      <div class="p-4">
        <div class="flex items-center gap-3">
          <!-- Search section - clean design -->
          <div class="flex-1 min-w-0">
            <ExerciseSearch @selected-exercise="selectExercise" :editingExercise="props.exercise" />
          </div>

          <!-- Save button -->
          <button
            @click="handleSave"
            class="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white px-4 py-2 rounded-lg transition-all duration-200 font-medium text-sm flex items-center gap-2 flex-shrink-0"
          >
            <CheckIcon class="w-4 h-4" />
            Save
          </button>
        </div>

        <!-- Progress bar -->
        <div class="mt-3 h-0.5 bg-gray-700 rounded-full overflow-hidden">
          <div class="h-full bg-gradient-to-r from-purple-400/80 to-purple-500/80 w-full"></div>
        </div>
      </div>

      <!-- Content -->
      <div class="px-4 pb-4 flex-1 space-y-4">
        <!-- Training Plan & Exercise Day Selection -->
        <!-- Training Plan & Exercise Day Selection -->
        <div class="mb-4">
          <!-- Toggle Header -->
          <div class="flex items-center justify-between mb-3">
            <div class="flex items-center gap-2">
              <div class="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
              <label class="text-sm font-medium text-white">Exercise Assignment</label>
            </div>

            <!-- Simple Toggle Switch -->
            <button
              @click="assignToggle = !assignToggle"
              class="relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2 focus:ring-offset-gray-800"
              :class="assignToggle ? 'bg-purple-500' : 'bg-gray-600'"
            >
              <span
                class="inline-block h-3 w-3 transform rounded-full bg-white transition-transform"
                :class="assignToggle ? 'translate-x-5' : 'translate-x-1'"
              ></span>
            </button>
          </div>

          <!-- Assignment Fields (shown when toggle is on) -->
          <div
            v-show="assignToggle"
            class="space-y-2 transition-all duration-200"
            :class="assignToggle ? 'opacity-100' : 'opacity-0'"
          >
            <div class="h-10 flex gap-2 text-sm">
              <div class="flex-1 relative">
                <select
                  v-model="selectedTrainingPlan"
                  @change="selectedExerciseDay = null"
                  class="w-full bg-gray-900/30 text-white px-3 py-1.5 rounded-lg border border-gray-600/30 focus:border-purple-400 focus:outline-none text-sm transition-all appearance-none cursor-pointer"
                >
                  <option :value="null" class="bg-gray-800 text-white">
                    Select training plan...
                  </option>
                  <option
                    v-for="plan in trainingPlans"
                    :key="plan.id"
                    :value="plan"
                    class="rounded-md bg-gray-800 text-white"
                  >
                    {{ plan.name }}
                  </option>
                </select>
                <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <svg
                    class="w-4 h-4 text-gray-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M19 9l-7 7-7-7"
                    ></path>
                  </svg>
                </div>
              </div>

              <div class="flex-1 relative">
                <select
                  v-model="selectedExerciseDay"
                  :disabled="!selectedTrainingPlan"
                  class="w-full bg-gray-900/30 text-white px-3 py-1.5 rounded-lg border transition-all appearance-none cursor-pointer"
                  :class="
                    !selectedTrainingPlan
                      ? 'border-gray-600/30 opacity-50 cursor-not-allowed'
                      : 'border-gray-600/30 focus:border-purple-400 focus:outline-none'
                  "
                >
                  <option :value="null" class="bg-gray-800 text-white">
                    {{ !selectedTrainingPlan ? 'Select plan first...' : 'Select exercise day...' }}
                  </option>
                  <option
                    v-for="day in selectedTrainingPlan?.exerciseDays"
                    :key="day.id"
                    :value="day"
                    class="bg-gray-800 text-white"
                  >
                    {{ day.name }}
                  </option>
                </select>
                <div class="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <svg
                    class="w-4 h-4 text-gray-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M19 9l-7 7-7-7"
                    ></path>
                  </svg>
                </div>
              </div>
            </div>

            <!-- Validation Message -->
            <div
              v-if="assignToggle && selectedTrainingPlan && !selectedExerciseDay"
              class="text-xs text-amber-400 flex items-center gap-1 mt-1"
            >
              <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fill-rule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clip-rule="evenodd"
                />
              </svg>
              Please select an exercise day to complete the assignment
            </div>
          </div>

          <!-- Unassigned Status (shown when toggle is off) -->
          <div
            v-show="!assignToggle"
            class="h-10 text-xs text-gray-400 bg-gray-800/30 px-3 py-1.5 rounded-lg border border-gray-600/20 flex items-center"
          >
            This exercise won't be assigned to any training plan. Can be assigned later.
          </div>
        </div>

        <!-- Exercise Header -->
        <ExerciseHeader :exercise="currentExercise as Exercise" />

        <!-- Exercise Notes -->
        <div
          class="bg-gradient-to-br from-gray-800/60 to-gray-800/30 backdrop-blur-sm rounded-lg p-3 border border-gray-700/30"
        >
          <div class="flex items-center gap-2 mb-2">
            <div class="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
            <label class="text-sm font-medium text-white">Exercise Notes</label>
          </div>
          <div class="relative">
            <FormTextArea
              id="create-edit-exercise-notes"
              v-model="currentExercise.note"
              class="no-scrollbar w-full bg-gray-900/30 text-white text-sm pl-3 pr-5 py-2 rounded-lg border border-gray-600/30 focus:border-purple-400 focus:outline-none resize-none transition-all placeholder-gray-500"
              rows="2"
              placeholder="Add notes about form, modifications, etc..."
            />
            <!-- Pencil icon -->
            <div class="absolute right-2 top-2">
              <PencilIcon class="w-3 h-3 text-gray-600" />
            </div>
          </div>
        </div>

        <!-- Progress Tracks Section -->
        <div class="space-y-2">
          <!-- Sets List -->
          <div v-if="currentExercise?.progressTracks?.length" class="space-y-2">
            <div v-for="(track, index) in currentExercise.progressTracks" :key="track.id">
              <ProgressTrack
                :track="track"
                @pop-progress-track="removeTrack(index)"
                :editSet="true"
              />
            </div>
          </div>

          <!-- Add Set Button -->
          <AppButton
            :class="{
              'w-full': true,
              'mb-5': currentExercise?.progressTracks?.length !== 0,
            }"
            color="purple"
            :icon="PlusIcon"
            icon-position="left"
            variant="secondary"
            @click="addNewTrack"
          >
            Add Set
          </AppButton>
          <!-- Empty State -->
          <EmptyState
            v-if="currentExercise?.progressTracks?.length === 0"
            title="No sets yet"
            description="Add your first set"
            size="sm"
            variant="default"
          />
        </div>
      </div>
    </div>
  </Modal>
</template>

<script setup lang="ts">
import { handleAsync } from '@/utils/handleAsync'
import type { Exercise } from '@/models/ExerciseModel.ts'
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel.ts'
import Modal from '@/components/ui/interaction/Modal.vue'
import { PlusIcon, CheckIcon, PencilIcon } from '@/components/icons'
import { useModalStore } from '@/stores/modalStore.ts'
import { ExerciseService } from '@/services/ExerciseService.ts'
import { useDaySelection } from '@/composables/useDaySelection.ts'
import { useFlashStore } from '@/stores/flashStore.ts'
import { TrainingPlanService } from '@/services/TrainingPlanService'
import type { TrainingPlan } from '@/models/TrainingPlanModel'
import type { ExerciseDay } from '@/models/ExerciseDayModel'
import { ExerciseDayService } from '@/services/ExerciseDayService'
const trainingPlanService = new TrainingPlanService()
const exerciseDayService = new ExerciseDayService()
interface Props {
  exercise?: Exercise | null
}
const props = defineProps<Props>()
interface Emits {
  'push-exercise': [exercise: Exercise]
}
const emit = defineEmits<Emits>()
const modalStore = useModalStore()
const flashStore = useFlashStore()
const route = useRoute()
const { activeDayId } = useDaySelection()
// State
const currentExercise = ref<Partial<Exercise>>(
  props.exercise || {
    note: '',
    order: 0,
    exerciseTemplate: undefined,
    progressTracks: [],
  },
)
const trainingPlans = ref<TrainingPlan[]>([])
const selectedTrainingPlan = ref<TrainingPlan | null>(null)
const selectedExerciseDay = ref<ExerciseDay | null>(null)
const assignToggle = ref(true)
const handleSave = async (): Promise<void> => {
  if (!currentExercise.value?.exerciseTemplate) {
    flashStore.error('Please select an exercise first.')
    return
  }

  if (assignToggle.value) {
    if (!selectedTrainingPlan.value && !selectedExerciseDay.value) {
      flashStore.error('Please select a training plan and an exercise day.')
      return
    }
    if (selectedTrainingPlan.value && !selectedExerciseDay.value) {
      flashStore.error('Please select an exercise day within the selected training plan.')
      return
    }
  } else selectedExerciseDay.value = null

  await handleAsync(
    async () => {
      const exerciseService = new ExerciseService()
      let savedExercise: Exercise | undefined

      if (!props.exercise) {
        const currentExerciseCount = selectedExerciseDay.value?.id
          ? await exerciseService.getCountByExerciseDayId(selectedExerciseDay.value.id)
          : 999
        const newExercise = {
          exerciseTemplateId: currentExercise.value.exerciseTemplate!.id,
          exerciseTemplate: currentExercise.value.exerciseTemplate,
          exerciseDayId: selectedExerciseDay.value?.id ?? undefined,
          order: currentExerciseCount + 1,
          color: undefined,
          note: currentExercise.value.note || '',
          progressTracks: currentExercise.value.progressTracks || [],
        }
        const id = await exerciseService.add(newExercise)
        savedExercise = await exerciseService.get(id!)
      } else {
        currentExercise.value.exerciseDayId = selectedExerciseDay.value?.id ?? undefined
        await exerciseService.update(currentExercise.value)
        savedExercise = await exerciseService.get(props.exercise.id!)
        
      }
      if (!savedExercise) {
        throw new Error('Failed to save exercise. Please try again.')
      }
      emit('push-exercise', savedExercise)
      modalStore.close('create-edit-exercise')
    },
    {
      errorMessage: 'Failed to save exercise. Please try again.',
      successMessage: props.exercise
        ? 'Exercise updated successfully'
        : 'Exercise created successfully',
    },
  )
}

const addNewTrack = () => {
  if (!currentExercise.value.progressTracks) {
    currentExercise.value.progressTracks = []
  }

  const order = currentExercise.value.progressTracks?.length + 1
  const newTrack = {
    id: -1,
    exerciseId: currentExercise.value.id || 0,
    name: `Set ${order}`,
    order: order,
    progressData: [
      {
        id: -1,
        progressTrackId: -1,
        weight: 0,
        reps: 0,
        note: '',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ],
  }
  currentExercise.value.progressTracks.push(newTrack)
}

const removeTrack = (index: number) => {
  currentExercise.value.progressTracks?.splice(index, 1)
}

const selectExercise = (exercise: ExerciseTemplate | Exercise) => {
  if ('exerciseTemplate' in exercise) {
    currentExercise.value = exercise
  } else {
    currentExercise.value.exerciseTemplateId = exercise.id
    currentExercise.value.exerciseTemplate = exercise as ExerciseTemplate
  }
}

const resetCurrentExercise = () => {
  prefillSelects()
  if (props.exercise) {
    // Editing existing exercise - create deep copy
    currentExercise.value = {
      ...props.exercise,
      progressTracks:
        props.exercise.progressTracks?.map((track) => ({
          ...track,
          progressData: track.progressData?.map((data) => ({ ...data })) || [],
        })) || [],
    }
  } else {
    // Creating new exercise
    currentExercise.value = {
      note: '',
      order: 0,
      exerciseTemplate: undefined,
      progressTracks: [],
    }
  }
}

const prefillSelects = async () => {
  trainingPlans.value = await trainingPlanService.getAllWithExerciseDays()
  assignToggle.value = true
  selectedExerciseDay.value = null
  selectedTrainingPlan.value = null

  // Editing exercise inside plan
  if (props.exercise) {
    if (props.exercise.exerciseDayId) {
      // Get the exercise day to extract the id and trainingPlanId
      const exerciseDay = await exerciseDayService.get(props.exercise.exerciseDayId)
      if (exerciseDay) {
        // Find the plan in the loaded trainingPlans
        selectedTrainingPlan.value =
          trainingPlans.value.find((plan) => plan.id === exerciseDay.trainingPlanId) || null
        // Find the day in the plan's exerciseDays
        selectedExerciseDay.value =
          selectedTrainingPlan.value?.exerciseDays?.find((day) => day.id === exerciseDay.id) || null
      } else {
        selectedTrainingPlan.value = null
        selectedExerciseDay.value = null
      }
    }
    return
  }

  // Editing orphaned exercise from library (no plan selected)
  if (!route.params.id || !route.path.includes('training-plan')) {
    return
  }

  // Is creating new exercise inside plan
  const foundPlan = trainingPlans.value.find((plan) => plan.id === Number(route.params.id)) || null
  if (foundPlan) {
    selectedTrainingPlan.value = foundPlan
    selectedExerciseDay.value =
      foundPlan.exerciseDays?.find((day) => day.id === activeDayId.value) || null
    if (selectedExerciseDay.value) {
      return
    }
  }
  selectedExerciseDay.value = null
  selectedTrainingPlan.value = null
}

// Watch props changes (for switching between edit/create)
watch(
  () => props.exercise,
  () => {
    resetCurrentExercise()
  },
  { immediate: true, deep: true },
)

// Also watch modal open state to handle create-to-create transitions
watch(
  () => modalStore.isOpen('create-edit-exercise'),
  (isOpen) => {
    if (isOpen) {
      resetCurrentExercise()
    }
  },
)

/* onMounted(async () => {
  trainingPlans.value = await trainingPlanService.getAllWithExerciseDays()
}) */
</script>
