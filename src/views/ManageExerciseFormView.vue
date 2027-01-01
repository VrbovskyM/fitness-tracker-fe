<template>
  <div v-if="!isPrefilling && selectedTemplate" class="space-y-3">
    <div>
      <button
        type="button"
        class="flex w-full min-h-10 items-center gap-2 text-sm text-secondary cursor-pointer hover:text-primary"
        :aria-expanded="assignmentOpen"
        @click="assignmentOpen = !assignmentOpen"
      >
        <TrainingPlansIcon class-name="size-5 shrink-0 text-muted" />
        <span class="flex-1 text-left wrap-anywhere">{{ assignmentLabel }}</span>
        <span class="text-accent-secondary-stats font-medium text-xs">
          {{ assignmentOpen ? 'Close' : 'Change' }}
        </span>
        <ChevronDownIcon class="text-muted" :class="{ 'rotate-180': assignmentOpen }" />
      </button>
      <div v-if="assignmentOpen" class="space-y-2 border-b border-subtle pb-3">
        <div class="flex items-center justify-between min-h-9">
          <span class="text-sm font-medium text-secondary">Assign to Plan</span>
          <AppToggle v-model="assignToggle" aria-label="Assign to Plan" />
        </div>
        <template v-if="assignToggle">
          <div class="grid grid-cols-2 gap-2">
            <label class="text-xs text-muted">
              Training plan
              <select
                v-model="selectedTrainingPlan"
                class="w-full mt-1 bg-surface text-primary p-2 rounded-md border border-subtle"
                @change="selectedExerciseDay = null"
              >
                <option :value="null">Choose plan</option>
                <option v-for="plan in trainingPlans" :key="plan.id" :value="plan">
                  {{ plan.name }}
                </option>
              </select>
            </label>
            <label class="text-xs text-muted">
              Exercise day
              <select
                v-model="selectedExerciseDay"
                :disabled="!selectedTrainingPlan"
                class="w-full mt-1 bg-surface text-primary p-2 rounded-md border border-subtle disabled:opacity-50"
              >
                <option :value="null">Choose day</option>
                <option
                  v-for="day in selectedTrainingPlan?.exerciseDays"
                  :key="day.id"
                  :value="day"
                >
                  {{ day.name }}
                </option>
              </select>
            </label>
          </div>
          <div
            v-if="selectedTrainingPlan && !selectedExerciseDay"
            class="text-xs text-warning flex items-center gap-1"
          >
            <WarningIcon class-name="size-4" /> Select an exercise day
          </div>
        </template>
        <p v-else class="text-xs text-muted">You can assign this exercise later.</p>
      </div>
    </div>

    <div class="rounded-xl bg-surface border border-subtle px-3">
      <div class="flex items-center gap-3 py-2">
        <button
          type="button"
          aria-label="Replace exercise"
          class="flex shrink-0 flex-col items-center gap-1 rounded-lg text-xs font-medium text-accent-secondary-stats hover:bg-hover cursor-pointer"
          @click="modalStore.open('exercise-library-modal')"
        >
          <ExerciseImage :image-src="selectedTemplate.imageSrc" :name="selectedTemplate.name" />
          Replace
        </button>
        <div class="min-w-0 flex-1">
          <AppInput
            v-if="renaming"
            v-model="customName"
            v-focus
            aria-label="Exercise name"
            placeholder="Exercise name"
            size="sm"
            variant="ghost"
            border-style="bottom"
            class="w-full min-h-9 px-0! font-semibold"
            @blur="renaming = false"
            @keydown.enter.prevent="renaming = false"
          />
          <button
            v-else
            type="button"
            :aria-label="`Rename exercise ${customName}`"
            class="flex min-h-9 w-full items-center gap-2 text-left text-sm font-semibold text-primary hover:text-accent-secondary cursor-text"
            @click="renaming = true"
          >
            <span
              class="wrap-anywhere"
              :class="{
                capitalize: !selectedTemplate.isCustom && customName === selectedTemplate.name,
              }"
            >
              {{ customName.trim() || 'Exercise name' }}
            </span>
            <PencilIcon class="size-3.5 shrink-0 text-muted" />
          </button>
          <p v-if="templateDetails" class="text-xs text-muted wrap-anywhere">
            {{ templateDetails }}
          </p>
        </div>
      </div>
      <div class="border-t border-subtle">
        <label
          v-if="noteOpen || currentExercise.note"
          class="flex min-h-11 items-center gap-2 text-muted"
        >
          <NoteIcon class-name="size-4 shrink-0" />
          <AppInput
            v-model="currentExercise.note"
            v-focus="noteOpen"
            variant="ghost"
            size="sm"
            placeholder="Add exercise note..."
            aria-label="Exercise note"
            class="min-w-0 flex-1"
            @focus="noteOpen = true"
            @blur="noteOpen = false"
          />
          <PencilIcon class="size-3 shrink-0" />
        </label>
        <button
          v-else
          type="button"
          class="flex min-h-10 w-full items-center gap-2 text-accent-secondary-stats text-sm cursor-pointer hover:text-primary"
          @click="noteOpen = true"
        >
          <PlusIcon class-name="size-4" /> Add exercise note
        </button>
      </div>
    </div>
    <div v-if="showCopyModeToggle">
      <div class="flex items-center justify-between mb-2">
        <div class="flex items-center gap-1.5">
          <div class="w-1.5 h-1.5 bg-accent-secondary-stats rounded-full"></div>
          <span class="text-xs font-medium text-secondary">Copy Mode</span>
        </div>
        <AppToggle aria-label="Copy mode" v-model="isDeepCopy" />
      </div>

      <!-- Copy Mode Description -->
      <div class="bg-surface px-2.5 py-2 rounded-md">
        <div v-if="isDeepCopy" class="text-xs text-secondary">
          <div class="font-medium text-success mb-1">✓ Create independent copy</div>
          <div class="text-muted">
            Changes to this exercise won't affect the original. Your progress history will be copied
            over.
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

    <AppButton
      intent="secondary"
      :icon="CheckIcon"
      class="w-full min-h-11 gradient-secondary-br"
      @click="handleSave(selectedTemplate)"
    >
      {{ props.id ? 'Update' : 'Save exercise' }}
    </AppButton>

    <section class="space-y-2 border-t border-subtle pt-3">
      <h2 class="flex items-center gap-1.5 text-sm font-semibold text-primary">
        <span class="size-1.5 bg-accent-secondary-stats rounded-full"></span>Sets
      </h2>
      <draggable
        v-if="currentExercise.progressTracks?.length"
        v-model="currentExercise.progressTracks"
        item-key="id"
        handle=".drag-handle"
        ghost-class="ghost"
        chosen-class="chosen"
        drag-class="drag"
        :force-fallback="true"
        class="space-y-2"
        @end="updateTrackOrder"
      >
        <template #item="{ element, index }">
          <div>
            <ProgressTrack
              :track="element"
              edit-set
              @pop-progress-track="removeTrack(index)"
              @track-changed="updateTrack(index, $event)"
            />
          </div>
        </template>
      </draggable>
      <div v-else class="text-center py-3 text-xs text-muted">No sets added yet</div>
      <AppButton
        variant="secondary"
        intent="secondary"
        :icon="PlusIcon"
        class="w-full min-h-10"
        @click="addNewTrack"
      >
        Add set
      </AppButton>
    </section>
  </div>

  <Modal
    modal-id="exercise-library-modal"
    fullscreen
    title="Choose an exercise"
    @dismiss="dismissPicker"
  >
    <LibraryView @exercise-selected="selectExercise" />
  </Modal>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import draggable from 'vuedraggable'
import {
  CheckIcon,
  ChevronDownIcon,
  NoteIcon,
  PencilIcon,
  PlusIcon,
  TrainingPlansIcon,
  WarningIcon,
} from '@/components/icons'
import { useExercise } from '@/composables/domain/useExercise'
import { useExerciseTemplate } from '@/composables/domain/useExerciseTemplate'
import type { Exercise } from '@/models/ExerciseModel'
import type { ExerciseDay } from '@/models/ExerciseDayModel'
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel'
import { ProgressData } from '@/models/ProgressTrackModel'
import type { TrainingPlan } from '@/models/TrainingPlanModel'
import { ExerciseService } from '@/services/ExerciseService'
import { ProgressTrackService } from '@/services/ProgressTrackService'
import { TrainingPlanService } from '@/services/TrainingPlanService'
import { useFlashStore } from '@/stores/flashStore'
import { useModalStore } from '@/stores/modalStore'
import type { IWorkoutInputs } from '@/stores/workoutDraftStore'
import LibraryView from '@/views/LibraryView.vue'

// ======================
// PROPS
// ======================
const props = defineProps<{ id?: number }>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const router = useRouter()
const route = useRoute()
const flashStore = useFlashStore()
const modalStore = useModalStore()
const trainingPlanService = new TrainingPlanService()
const exerciseService = new ExerciseService()
const progressTrackService = new ProgressTrackService()
const { createExercise, updateExercise } = useExercise()
const { editExerciseTemplate } = useExerciseTemplate()

// ======================
// REACTIVE STATE
// ======================
const currentExercise = ref<Partial<Exercise>>({
  note: '',
  order: 0,
  progressTracks: [],
})
const isPrefilling = ref(true)
const trainingPlans = ref<TrainingPlan[]>([])
const selectedTrainingPlan = ref<TrainingPlan | null>(null)
const selectedExerciseDay = ref<ExerciseDay | null>(null)
const assignToggle = ref(true)
const customName = ref('')
const assignmentOpen = ref(false)
const noteOpen = ref(false)
const renaming = ref(false)
const isDeepCopy = ref(true)
const showCopyModeToggle = ref(false)

provide('managingExercise', currentExercise.value)

// ======================
// COMPUTED
// ======================
const selectedTemplate = computed(() => currentExercise.value.exerciseTemplate)
const choosingFirstExercise = computed((): boolean => !props.id && !selectedTemplate.value)
const templateDetails = computed((): string =>
  [selectedTemplate.value?.targetMuscles?.[0], selectedTemplate.value?.equipments?.[0]]
    .filter(Boolean)
    .join(' · '),
)
const assignmentLabel = computed((): string => {
  if (!assignToggle.value) return 'Unassigned'
  if (!selectedTrainingPlan.value) return 'Choose a plan and day'
  return `${selectedTrainingPlan.value.name} · ${selectedExerciseDay.value?.name ?? 'Choose day'}`
})

// ======================
// METHODS
// ======================
const vFocus = {
  mounted(element: HTMLInputElement, binding: { value?: boolean }): void {
    if (binding.value !== false) element.focus()
  },
}

function dismissPicker(): void {
  if (!choosingFirstExercise.value) return
  if (window.history.length > 1) router.back()
  else router.replace('/')
}

const handleSave = async (template: ExerciseTemplate): Promise<void> => {
  if (assignToggle.value && !selectedExerciseDay.value) {
    assignmentOpen.value = true
    flashStore.error(
      selectedTrainingPlan.value
        ? 'Please select an exercise day within the selected training plan.'
        : 'Please select a training plan and an exercise day.',
    )
    return
  }

  const name = customName.value.trim()
  if (!name) {
    renaming.value = true
    flashStore.error('Please provide a name for the exercise.')
    return
  }
  for (const [index, track] of (currentExercise.value.progressTracks ?? []).entries()) {
    const data = track.progressData?.[0]
    if (!data) continue
    const error = ProgressTrackService.inputError(data.weight, data.reps)
    if (error) {
      flashStore.error(error, track.name || `Set ${index + 1}`)
      return
    }
  }
  currentExercise.value.exerciseDayId = assignToggle.value
    ? selectedExerciseDay.value?.id
    : undefined

  if (name !== template.name.trim()) {
    const saved = await editExerciseTemplate(template, { name })
    if (!saved) return
    currentExercise.value.exerciseTemplateUid = saved.uid
    currentExercise.value.exerciseTemplate = saved
  }
  const save = props.id ? updateExercise : createExercise
  await save(currentExercise.value, () => router.back())
}

const addNewTrack = (): void => {
  const exercise = currentExercise.value
  exercise.progressTracks ??= []

  const order = exercise.progressTracks.length + 1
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

  exercise.progressTracks.push({
    id: tempId,
    exerciseId: exercise.id || 0,
    name: `Set ${order}`,
    order,
    progressData: [progressData],
  })
}

const removeTrack = (index: number): void => {
  currentExercise.value.progressTracks?.splice(index, 1)
}

const updateTrackOrder = (): void => {
  currentExercise.value.progressTracks?.forEach((track, index) => {
    track.order = index + 1
  })
}

const updateTrack = (
  index: number,
  localData: { setName: string; progressData: IWorkoutInputs },
): void => {
  const track = currentExercise.value.progressTracks?.[index]
  if (!track) return

  track.name = localData.setName

  const data = track.progressData?.[0]
  if (!data) return

  const { weight, reps, note } = localData.progressData
  data.weight = weight === '' ? NaN : Number(weight)
  data.reps = reps === '' ? NaN : Number(reps)
  data.note = note
}

const selectExercise = (exercise: ExerciseTemplate | Exercise): void => {
  const isExistingExercise = 'exerciseTemplateUid' in exercise
  renaming.value = false
  showCopyModeToggle.value = isExistingExercise

  if (isExistingExercise) {
    currentExercise.value = exercise

    if (isDeepCopy.value) {
      deepCopyProgressTracks(exercise)
    } else {
      // TODO: Implement shallow copy logic
      console.log('Shallow copy selected - this will be implemented later')
    }

    if (props.id) {
      currentExercise.value.id = props.id
    }
  } else {
    currentExercise.value.exerciseTemplateUid = exercise.uid
    currentExercise.value.exerciseTemplate = exercise
  }

  customName.value = currentExercise.value.exerciseTemplate?.name || ''
  modalStore.close('exercise-library-modal')
}

async function deepCopyProgressTracks(exercise: Exercise): Promise<void> {
  if (exercise.progressTracks) {
    const tracks = await progressTrackService.getByExerciseIdWithAllData(exercise.id)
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

const prefillAssignment = async (): Promise<void> => {
  trainingPlans.value = await trainingPlanService.getAllWithExerciseDays()
  if (!props.id && route.query.from === 'library') return

  let dayId = currentExercise.value.exerciseDayId
  let plansToSearch = trainingPlans.value

  if (!props.id || !dayId) {
    const planId = Number(route.query.trainingPlanId)
    dayId = Number(route.query.exerciseDayId)
    plansToSearch = trainingPlans.value.filter((plan) => plan.id === planId)
  }

  for (const plan of plansToSearch) {
    const day = plan.exerciseDays?.find((candidate) => candidate.id === dayId)
    if (!day) continue

    selectedTrainingPlan.value = plan
    selectedExerciseDay.value = day
    return
  }
}

// ======================
// LIFECYCLE HOOKS
// ======================
if (!props.id) {
  onBeforeRouteLeave(() => {
    if (choosingFirstExercise.value) modalStore.close('exercise-library-modal')
  })
}

onMounted(async (): Promise<void> => {
  if (props.id) {
    const exercise = await exerciseService.get(props.id)
    if (exercise) {
      currentExercise.value = exercise
      customName.value = exercise.exerciseTemplate?.name || ''
    }
  } else {
    addNewTrack()
    modalStore.open('exercise-library-modal')
  }
  await prefillAssignment()
  assignmentOpen.value = !selectedExerciseDay.value
  isPrefilling.value = false
})
</script>

<style scoped>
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
