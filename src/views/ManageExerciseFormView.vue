<template>
  <div
    v-if="!isPrefilling && selectedTemplate"
    class="space-y-3"
    :style="{ paddingBottom: `calc(${footerOffset}px + ${footerPadding})` }"
  >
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
        <ChevronDownIcon
          class="text-muted motion-safe:transition-transform motion-safe:duration-200"
          :class="{ 'rotate-180': assignmentOpen }"
        />
      </button>
      <Transition name="expand">
        <div v-if="assignmentOpen" class="grid grid-rows-[1fr]">
          <div class="min-h-0">
            <div class="space-y-2 border-b border-subtle pb-3">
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
        </div>
      </Transition>
    </div>
    <div class="flex items-center gap-2.5 rounded-xl bg-surface border border-subtle px-3 py-1.5">
      <button
        type="button"
        aria-label="Replace exercise"
        class="shrink-0 rounded-lg cursor-pointer"
        @click="modalStore.open('exercise-library-modal')"
      >
        <ExerciseImage :image-src="selectedTemplate.imageSrc" :name="selectedTemplate.name" />
      </button>
      <div class="min-w-0 flex-1">
        <AppInput
          v-if="renaming"
          v-model="customName"
          v-focus
          aria-label="Exercise name"
          placeholder="Exercise name"
          size="sm"
          background="main"
          class="edit-field w-full min-h-9 font-semibold"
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
            class="min-w-0 flex-1 wrap-anywhere"
            :class="{
              capitalize: !selectedTemplate.isCustom && customName === selectedTemplate.name,
            }"
          >
            {{ customName.trim() || 'Exercise name' }}
          </span>
          <PencilIcon class="size-3.5 shrink-0 text-muted" />
        </button>
        <div class="border-t border-subtle">
          <label
            v-if="noteOpen || currentExercise.note"
            class="relative flex h-9 min-h-9 items-center gap-2 text-muted transition-[height] duration-200 motion-reduce:transition-none"
            :style="{ height: noteOpen ? noteHeight : undefined }"
          >
            <AppTextarea
              v-model="currentExercise.note"
              v-focus="noteOpen"
              :variant="noteOpen ? 'default' : 'ghost'"
              :rows="1"
              resize="none"
              background="main"
              size="sm"
              placeholder="Add note..."
              aria-label="Exercise note"
              class="edit-field absolute inset-0 w-full h-full overflow-hidden transition-none!"
              :class="{ 'opacity-0': !noteOpen }"
              @focus="focusNote"
              @input="resizeNote"
              @blur="noteOpen = false"
            />
            <template v-if="!noteOpen">
              <span
                aria-hidden="true"
                class="pointer-events-none flex-1 truncate text-xs text-secondary"
              >
                {{ currentExercise.note }}
              </span>
              <PencilIcon class="pointer-events-none size-3.5 shrink-0" />
            </template>
          </label>
          <button
            v-else
            type="button"
            aria-label="Add exercise note"
            class="flex min-h-9 w-full items-center gap-1.5 text-accent-secondary-stats text-sm cursor-pointer hover:text-primary"
            @click="noteOpen = true"
          >
            <PlusIcon class-name="size-4" /> Add note
          </button>
        </div>
      </div>
      <AppButton
        variant="secondary"
        intent="secondary"
        aria-label="Swap exercise"
        :icon="SwapIcon"
        class="shrink-0 min-h-10 gap-1.5 px-2.5 text-accent-secondary-stats"
        @click="modalStore.open('exercise-library-modal')"
      >
        Swap
      </AppButton>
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

    <section ref="setsSection" class="space-y-2 border-t border-subtle pt-3">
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
          <div data-set-item>
            <ProgressTrack
              :track="element"
              edit-set
              @pop-progress-track="animateSets(() => removeTrack(index))"
              @track-changed="updateTrack(index, $event)"
            />
          </div>
        </template>
      </draggable>
      <div v-else data-set-item class="text-center py-3 text-xs text-muted">No sets added yet</div>
      <AppButton
        variant="secondary"
        intent="secondary"
        :icon="PlusIcon"
        data-set-item
        class="w-full min-h-10"
        @click="animateSets(addNewTrack)"
      >
        Add set
      </AppButton>
    </section>

    <footer
      class="fixed inset-x-0 z-20 border-t border-subtle bg-main"
      :style="{ bottom: `${footerOffset}px` }"
    >
      <div class="mx-auto max-w-2xl px-4 pt-2.5" :style="{ paddingBottom: footerPadding }">
        <AppButton
          intent="secondary"
          :icon="CheckIcon"
          class="w-full min-h-11 gradient-secondary-br"
          @click="handleSave(selectedTemplate)"
        >
          {{ props.id ? 'Update' : 'Save exercise' }}
        </AppButton>
      </div>
    </footer>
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
import { useEventListener } from '@vueuse/core'
import draggable from 'vuedraggable'
import {
  CheckIcon,
  ChevronDownIcon,
  PencilIcon,
  PlusIcon,
  SwapIcon,
  TrainingPlansIcon,
  WarningIcon,
} from '@/components/icons'
import { useExercise } from '@/composables/domain/useExercise'
import { useExerciseTemplate } from '@/composables/domain/useExerciseTemplate'
import { useExpandingNote } from '@/composables/useExpandingNote'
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
import { isIOS } from '@/utils/genericHelper'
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
const { noteHeight, resizeNote } = useExpandingNote()

// ======================
// REACTIVE STATE
// ======================
const currentExercise = ref<Partial<Exercise>>({
  note: '',
  order: 0,
  progressTracks: [],
})
const isPrefilling = ref(true)
const setsSection = ref<HTMLElement>()
const footerOffset = ref(0)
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

provide('isExercisePicker', true)

// ======================
// COMPUTED
// ======================
const selectedTemplate = computed(() => currentExercise.value.exerciseTemplate)
const footerPadding = computed((): string => {
  if (footerOffset.value > 0) return '0.625rem'
  return `max(${isIOS() ? '2.25rem' : '0.625rem'}, env(safe-area-inset-bottom, 0px))`
})
const choosingFirstExercise = computed((): boolean => !props.id && !selectedTemplate.value)
const assignmentLabel = computed((): string => {
  if (!assignToggle.value) return 'Unassigned'
  if (!selectedTrainingPlan.value) return 'Choose a plan and day'
  return `${selectedTrainingPlan.value.name} · ${selectedExerciseDay.value?.name ?? 'Choose day'}`
})

// ======================
// METHODS
// ======================
const vFocus = {
  mounted(element: HTMLInputElement | HTMLTextAreaElement, binding: { value?: boolean }): void {
    if (binding.value !== false) element.focus()
  },
}

async function focusNote(event: FocusEvent): Promise<void> {
  noteOpen.value = true
  await nextTick()
  resizeNote(event)
}

function dismissPicker(): void {
  if (!choosingFirstExercise.value) return
  if (window.history.length > 1) router.back()
  else router.replace('/')
}

function positionFooter(): void {
  const viewport = window.visualViewport
  if (!viewport) return
  footerOffset.value = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)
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

async function animateSets(change: () => void): Promise<void> {
  const section = setsSection.value
  if (!section?.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    change()
    return
  }

  const items = (): HTMLElement[] => Array.from(section.querySelectorAll('[data-set-item]'))
  const positions = new Map(items().map((item) => [item, item.offsetTop]))
  change()
  await nextTick()

  for (const item of items()) {
    const previousTop = positions.get(item)
    if (previousTop === item.offsetTop) continue
    const entering = previousTop === undefined
    const offset = entering ? -8 : previousTop - item.offsetTop
    item.animate(
      [
        { transform: `translateY(${offset}px)`, opacity: entering ? 0 : 1 },
        { transform: 'translateY(0)', opacity: 1 },
      ],
      { duration: 200, easing: 'ease-out' },
    )
  }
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
useEventListener(window.visualViewport, ['resize', 'scroll'], positionFooter)

if (!props.id) {
  onBeforeRouteLeave(() => {
    if (choosingFirstExercise.value) modalStore.close('exercise-library-modal')
  })
}

onMounted(async (): Promise<void> => {
  positionFooter()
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
@media (prefers-reduced-motion: no-preference) {
  .edit-field:focus {
    animation: enter-edit 150ms ease-out;
  }

  @keyframes enter-edit {
    from {
      opacity: 0.5;
      transform: translateX(-4px);
    }
  }

  .expand-enter-active,
  .expand-leave-active {
    overflow: hidden;
    transition:
      grid-template-rows 200ms ease,
      opacity 200ms ease;
  }

  .expand-leave-active {
    pointer-events: none;
  }

  .expand-enter-from,
  .expand-leave-to {
    grid-template-rows: 0fr;
    opacity: 0;
  }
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
