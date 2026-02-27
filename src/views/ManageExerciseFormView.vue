<!-- eslint-disable @typescript-eslint/no-unused-vars -->
<template>
  <transition name="fade">
    <div v-if="!isPrefilling" class="flex flex-col bg-main h-full">
      <!--  Save Button -->
      <div class="">
        <button
          @click="handleSave"
          class="w-full gradient-secondary hover:gradient-secondary-br text-on-accent px-4 py-2 rounded-md transition-all duration-200 font-medium text-sm flex items-center justify-center gap-2"
        >
          <CheckIcon class="w-4 h-4" />
          {{ props.id ? 'Update' : 'Save' }}
        </button>
      </div>

      <div class="border-b border-muted my-3" />
      <!--  Content -->
      <div class="flex-1 space-y-3 overflow-y-auto">
        <!-- Exercise Template -->

        <!-- Assignment Toggle -->
        <div>
          <div class="flex items-center justify-between mb-2">
            <div class="flex items-center gap-1.5">
              <div class="w-1.5 h-1.5 bg-accent-secondary-stats rounded-full"></div>
              <span class="text-xs font-medium text-secondary">Assign to Plan</span>
            </div>
            <button
              @click="assignToggle = !assignToggle"
              class="relative inline-flex h-5 w-9 items-center rounded-full transition-colors"
              :class="assignToggle ? 'bg-accent-secondary' : 'bg-elevated'"
            >
              <span
                class="inline-block h-3 w-3 transform rounded-full bg-on-accent transition-transform"
                :class="assignToggle ? 'translate-x-5' : 'translate-x-1'"
              ></span>
            </button>
          </div>

          <!--  Assignment Fields -->
          <div v-if="assignToggle" class="space-y-2">
            <div class="flex">
              <select
                v-model="selectedTrainingPlan"
                @change="selectedExerciseDay = null"
                class="w-full bg-main text-primary px-2.5 py-2 rounded-md border border-subtle focus:border-accent-secondary focus:outline-none text-xs appearance-none"
              >
                <option :value="null">Training plan...</option>
                <option v-for="plan in trainingPlans" :key="plan.id" :value="plan">
                  {{ plan.name }}
                </option>
              </select>

              <select
                v-model="selectedExerciseDay"
                :disabled="!selectedTrainingPlan"
                class="w-full bg-main text-primary px-2.5 py-2 rounded-md border border-subtle focus:border-accent-secondary focus:outline-none text-xs appearance-none"
                :class="{ 'opacity-50': !selectedTrainingPlan }"
              >
                <option :value="null">
                  {{ !selectedTrainingPlan ? 'Select plan first...' : 'Exercise day...' }}
                </option>
                <option
                  v-for="day in selectedTrainingPlan?.exerciseDays"
                  :key="day.id"
                  :value="day"
                >
                  {{ day.name }}
                </option>
              </select>
            </div>
            <!--  Warning -->
            <div
              v-if="selectedTrainingPlan && !selectedExerciseDay"
              class="text-xs text-warning flex items-center gap-1"
            >
              <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fill-rule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clip-rule="evenodd"
                />
              </svg>
              Select exercise day
            </div>
          </div>

          <!-- Unassigned State -->
          <div v-else class="text-xs text-muted bg-surface px-2.5 py-2 rounded-md">
            Unassigned - can be assigned later
          </div>
        </div>

        <!-- Exercise header -->
        <div>
          <div class="flex items-center gap-1.5 mb-2">
            <div class="w-1.5 h-1.5 bg-accent-secondary-stats rounded-full"></div>
            <span class="text-xs font-medium text-secondary">Template</span>
          </div>
          <ExerciseHeader
            ref="exerciseHeaderRef"
            :mode="currentExercise.exerciseTemplate ? 'edit' : 'create'"
            :exercise="currentExercise as Exercise"
            @selectTemplate="modalStore.open('exercise-library-modal')"
            @nameChanged="customName = $event.trim()"
          />
        </div>

        <!-- Copy Mode Toggle (only shown when selecting existing exercise) -->
        <div v-if="showCopyModeToggle">
          <div class="flex items-center justify-between mb-2">
            <div class="flex items-center gap-1.5">
              <div class="w-1.5 h-1.5 bg-accent-secondary-stats rounded-full"></div>
              <span class="text-xs font-medium text-secondary">Copy Mode</span>
            </div>
            <button
              @click="isDeepCopy = !isDeepCopy"
              class="relative inline-flex h-5 w-9 items-center rounded-full transition-colors"
              :class="isDeepCopy ? 'bg-accent-secondary' : 'bg-elevated'"
            >
              <span
                class="inline-block h-3 w-3 transform rounded-full bg-on-accent transition-transform"
                :class="isDeepCopy ? 'translate-x-5' : 'translate-x-1'"
              ></span>
            </button>
          </div>

          <!-- Copy Mode Description -->
          <div class="bg-surface px-2.5 py-2 rounded-md">
            <div v-if="isDeepCopy" class="text-xs text-secondary">
              <div class="font-medium text-success mb-1">✓ Create independent copy</div>
              <div class="text-muted">
                Changes to this exercise won't affect the original. Your progress history will be
                copied over.
              </div>
            </div>
            <div v-else class="text-xs text-secondary">
              <div class="font-medium text-accent mb-1">🔗 Keep linked to original</div>
              <div class="text-muted">
                This exercise will update automatically if the original exercise changes. Shared
                progress tracking.
              </div>
            </div>
          </div>
        </div>

        <!-- Notes -->
        <div class="">
          <div class="flex items-center gap-1.5 mb-2">
            <div class="w-1.5 h-1.5 bg-accent-secondary-stats rounded-full"></div>
            <span class="text-xs font-medium text-secondary">Note</span>
          </div>
          <AppInput
            v-model="currentExercise.note"
            size="sm"
            background="main"
            class="w-full"
            placeholder="Add notes..."
          />
        </div>

        <!--  Sets -->
        <div>
          <div class="flex items-center justify-between mb-2">
            <div class="flex items-center gap-1.5">
              <div class="w-1.5 h-1.5 bg-accent-secondary-stats rounded-full"></div>
              <span class="text-xs font-medium text-secondary">Sets</span>
            </div>
            <button
              @click="addNewTrack"
              class="bg-accent-secondary hover:bg-accent-secondary-hover text-on-accent px-2.5 py-1 rounded-md text-xs flex items-center gap-1 transition-colors"
            >
              <PlusIcon class="w-2 h-2" />
              Add
            </button>
          </div>

          <!--  Sets List -->
          <div v-if="currentExercise?.progressTracks?.length" class="space-y-2">
            <draggable
              v-model="currentExercise.progressTracks"
              item-key="id"
              handle=".drag-handle"
              ghost-class="ghost"
              chosen-class="chosen"
              drag-class="drag"
              @start="console.log('Drag started', $event)"
              @end="updateTrackOrder()"
              :force-fallback="true"
              class="space-y-2"
            >
              <template #item="{ element, index }">
                <div>
                  <ProgressTrack
                    :track="element"
                    @pop-progress-track="removeTrack(index)"
                    @track-changed="updateTrack(index, $event)"
                    :editSet="true"
                  />
                </div>
              </template>
            </draggable>
          </div>

          <!--  Empty State -->
          <div v-else class="text-center py-3 text-xs text-muted">No sets added yet</div>
        </div>
      </div>
    </div>
  </transition>

  <Modal modalId="exercise-library-modal" modalClass="mx-5 w-full" :isView="true">
    <LibraryView @exerciseSelected="selectExercise"></LibraryView>
  </Modal>
</template>

<script setup lang="ts">
import type { Exercise } from '@/models/ExerciseModel.ts'
import draggable from 'vuedraggable'
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel.ts'
import { PlusIcon, CheckIcon } from '@/components/icons'
import { ExerciseService } from '@/services/ExerciseService.ts'
import { useFlashStore } from '@/stores/flashStore.ts'
import { TrainingPlanService } from '@/services/TrainingPlanService'
import type { TrainingPlan } from '@/models/TrainingPlanModel'
import type { ExerciseDay } from '@/models/ExerciseDayModel'
import { ExerciseDayService } from '@/services/ExerciseDayService'
import router from '@/router'
import { useModalStore } from '@/stores/modalStore'
import LibraryView from '@/views/LibraryView.vue'
import { ProgressTrackService } from '@/services/ProgressTrackService'
import { ProgressData } from '@/models/ProgressTrackModel'
import { useExercise } from '@/composables/domain/useExercise'
import { useExerciseTemplate } from '@/composables/domain/useExerciseTemplate'
import AppInput from '@/components/ui/base/AppInput.vue'
const trainingPlanService = new TrainingPlanService()
const exerciseDayService = new ExerciseDayService()
const exerciseService = new ExerciseService()
const progressTrackService = new ProgressTrackService()
const { createExercise, updateExercise } = useExercise()
const { createExerciseTemplate } = useExerciseTemplate()
interface Props {
  id?: number
}
const props = defineProps<Props>()
const flashStore = useFlashStore()
const modalStore = useModalStore()
const route = useRoute()

// State
const currentExercise = ref<Partial<Exercise>>({
  note: '',
  order: 0,
  exerciseTemplate: undefined,
  progressTracks: [],
})
provide('managingExercise', currentExercise.value || null)
const isPrefilling = ref(true)
const trainingPlans = ref<TrainingPlan[]>([])
const selectedTrainingPlan = ref<TrainingPlan | null>(null)
const selectedExerciseDay = ref<ExerciseDay | null>(null)
const assignToggle = ref(true)
const customName = ref('')
const exerciseHeaderRef = ref<{ focus: () => void } | null>(null)

const isDeepCopy = ref(true)
const showCopyModeToggle = ref(false)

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

  if (customName.value.trim() === '') {
    flashStore.error('Please provide a name for the exercise.')
    return
  }
  // Set the exerciseDayId on the exercise object
  currentExercise.value.exerciseDayId = selectedExerciseDay.value?.id ?? undefined

  if (customName.value !== currentExercise.value.exerciseTemplate.name) {
    const { id: _id, ...templateWithoutId } = currentExercise.value.exerciseTemplate
    const newTemplate = {
      ...templateWithoutId,
      name: customName.value,
      isCustom: true,
    }
    await createExerciseTemplate(newTemplate, (id) => {
      currentExercise.value.exerciseTemplateId = id as number
      if (currentExercise.value.exerciseTemplate) {
        currentExercise.value.exerciseTemplate.id = id as number
      }
    })
  }
  console.log('Saving exercise:', currentExercise.value)
  if (props.id) {
    await updateExercise(currentExercise.value, () => {
      router.back()
    })
  } else {
    await createExercise(currentExercise.value, () => {
      router.back()
    })
  }
}

const addNewTrack = () => {
  if (!currentExercise.value.progressTracks) {
    currentExercise.value.progressTracks = []
  }

  const order = currentExercise.value.progressTracks?.length + 1
  // Generate a unique temporary ID for new tracks
  const tempId = -Date.now() - Math.random()

  const progressData = new ProgressData()
  progressData.id = -1
  progressData.progressTrackId = tempId
  progressData.weight = 0
  progressData.reps = 0
  progressData.note = ''
  progressData.createdAt = new Date()
  progressData.updatedAt = new Date()

  const newTrack = {
    id: tempId,
    exerciseId: currentExercise.value.id || 0,
    name: `Set ${order}`,
    order: order,
    progressData: [progressData],
  }
  currentExercise.value.progressTracks.push(newTrack)
}

const removeTrack = (index: number) => {
  currentExercise.value.progressTracks?.splice(index, 1)
}

const updateTrackOrder = () => {
  console.log('Updating track order')
  if (currentExercise.value.progressTracks) {
    currentExercise.value.progressTracks.forEach((track, index) => {
      track.order = index + 1
    })
  }
}

const updateTrack = (
  index: number,
  localData: { setName: string; progressData: { weight: number; reps: number; note: string } },
) => {
  if (currentExercise.value.progressTracks && currentExercise.value.progressTracks[index]) {
    const track = currentExercise.value.progressTracks[index]
    // Update track name
    track.name = localData.setName
    // Update progress data
    if (track.progressData && track.progressData[0]) {
      track.progressData[0].weight = localData.progressData.weight
      track.progressData[0].reps = localData.progressData.reps
      track.progressData[0].note = localData.progressData.note
    }
  }
}

const selectExercise = (exercise: ExerciseTemplate | Exercise) => {
  console.log('Selected exercise:', exercise)

  // Reset copy mode toggle visibility
  showCopyModeToggle.value = false

  if ('exerciseTemplate' in exercise) {
    // This is an existing Exercise (not just a template)
    showCopyModeToggle.value = true // Show the copy mode toggle

    const originExerciseId = exercise.id
    currentExercise.value = exercise

    // For now, always do deep copy (dummy logic - actual implementation will use isDeepCopy.value)
    if (isDeepCopy.value) {
      deepCopyProgressTracks(currentExercise.value as Exercise, originExerciseId)
    } else {
      // TODO: Implement shallow copy logic
      console.log('Shallow copy selected - this will be implemented later')
    }

    if (props.id) {
      currentExercise.value.id = props.id
    }
  } else {
    // This is an ExerciseTemplate (not an existing exercise)
    currentExercise.value.exerciseTemplateId = exercise.id
    currentExercise.value.exerciseTemplate = exercise as ExerciseTemplate
  }

  customName.value = currentExercise.value.exerciseTemplate?.name || ''
  modalStore.close('exercise-library-modal')
  exerciseHeaderRef.value?.focus()
}

async function deepCopyProgressTracks(exercise: Exercise, originExerciseId: number) {
  if (exercise.progressTracks) {
    const tracks = await progressTrackService.getByExerciseIdWithAllData(originExerciseId)
    for (let i = 0; i < tracks.length; i++) {
      const track = tracks[i]
      track.id = -(i + 1) // Generate unique negative ID
      // Deep copy all data by unassigning from selected exercise
      if (track.progressData) {
        track.progressData = track.progressData.map((data) => {
          const { id: _id, progressTrackId: _progressTrackId, ...rest } = data
          return rest as ProgressData
        })
        // sort progress data by createdAt descending
        track.progressData.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
      }
    }
    exercise.progressTracks = tracks
  }
}

const prefillSelects = async () => {
  assignToggle.value = true
  selectedExerciseDay.value = null
  selectedTrainingPlan.value = null

  if (route.query.from === 'library' && !props.id) {
    return
  }

  trainingPlans.value = await trainingPlanService.getAllWithExerciseDays()

  if (props.id && currentExercise.value.exerciseDayId) {
    const exerciseDay = await exerciseDayService.get(currentExercise.value.exerciseDayId)
    if (exerciseDay) {
      selectedTrainingPlan.value =
        trainingPlans.value.find((plan) => plan.id === exerciseDay.trainingPlanId) || null

      selectedExerciseDay.value =
        selectedTrainingPlan.value?.exerciseDays?.find((day) => day.id === exerciseDay.id) || null
    } else {
      selectedTrainingPlan.value = null
      selectedExerciseDay.value = null
    }
    return
  }

  const foundPlan =
    trainingPlans.value.find((plan) => plan.id === Number(route.query['trainingPlanId'])) || null
  if (foundPlan) {
    selectedTrainingPlan.value = foundPlan
    selectedExerciseDay.value =
      foundPlan.exerciseDays?.find((day) => day.id === Number(route.query['exerciseDayId'])) || null
    if (selectedExerciseDay.value) {
      return
    }
  }
  selectedExerciseDay.value = null
  selectedTrainingPlan.value = null
}

onMounted(async () => {
  if (props.id) {
    const exercise = await exerciseService.get(props.id)
    if (exercise) {
      currentExercise.value = exercise
      customName.value = exercise.exerciseTemplate?.name || ''
    }
  } else {
    addNewTrack()
  }
  await prefillSelects()
  setTimeout(() => {
    isPrefilling.value = false
  }, 50)
})
</script>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
.ghost {
  opacity: 0.5;
  background: var(--surface-elevated);
  border: 2px dashed var(--accent-primary);
}

.chosen {
  transform: scale(1.02);
  box-shadow: 0 5px 15px var(--shadow-color-accent);
}

.drag {
  transform: rotate(2deg);
  opacity: 0.8;
}
</style>
