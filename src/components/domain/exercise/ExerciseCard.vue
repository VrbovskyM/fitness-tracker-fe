<template>
  <div v-bind="$attrs" class="">
    <!-- Exercise Header -->
    <div class="flex gap-4 mb-2">
      <!-- Drag Handle (only visible in reorder mode) -->
      <div
        v-if="isReorderMode"
        class="drag-handle text-muted hover:text-secondary mt-4 cursor-grab"
      >
        <DragHandle />
      </div>

      <ExerciseHeader
        :exercise="exercise"
        :clickable="!isReorderMode"
        @click="$emit('toggle-exercise')"
        mode="view"
        class="flex-1"
      >
        <template #action>
          <!-- Menu Button -->
          <button
            ref="menuButton"
            @click.stop="popupStore.toggle(popupId)"
            class="text-muted hover:text-secondary p-3 rounded-md hover:bg-hover transition-colors h-10 w-10 flex items-center justify-center"
          >
            ⋯
          </button>
        </template>
      </ExerciseHeader>
    </div>

    <!-- Progress Tracks -->
    <Transition
      enter-active-class="transition-all duration-200 ease-in-out"
      leave-active-class="transition-all duration-200 ease-in-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div
        v-show="exerciseVisibility && exercise.progressTracks && exercise.progressTracks.length > 0"
        class="mt-2 bg-main rounded-md overflow-hidden"
      >
        <TransitionGroup
          tag="div"
          class="space-y-2"
          enter-active-class="transition-all duration-200 ease-in-out"
          leave-active-class="transition-all duration-200 ease-in-out"
          enter-from-class="opacity-0 -translate-y-2"
          enter-to-class="opacity-100 translate-y-0"
          leave-from-class="opacity-100 translate-y-0"
          leave-to-class="opacity-0 -translate-y-2"
        >
          <div v-for="track in exercise.progressTracks" :key="`${track.id}-track`">
            <ProgressTrack
              :track="track"
              :track-visibility="workoutStateStore.getTrackVisibility(activeDayId!, track.id)"
              @toggle-track="handleToggleTrackVisibility(track.id)"
              @data-updated="handleDataUpdated"
            />
          </div>
        </TransitionGroup>
      </div>
    </Transition>

    <!-- Dropdown Menu -->
    <ExerciseCardActions
      :popup-id="popupId"
      :trigger-element="menuButton"
      @edit="emit('edit')"
      @change-color="emit('change-color', props.exercise)"
      @toggle-reorder="emit('toggle-reorder')"
      @remove="emit('remove')"
    />
  </div>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { ref, computed, onMounted } from 'vue'
import type { Exercise } from '@/models/ExerciseModel.ts'
import type { ProgressData } from '@/models/ProgressTrackModel.ts'
import { usePopupStore } from '@/stores/popupStore.ts'
import { useWorkoutStateStore } from '@/stores/workoutStateStore'
import { useDaySelection } from '@/composables/domain/useDaySelection.ts'
import ProgressTrack from '@/components/domain/progressTrack/ProgressTrack.vue'
import DragHandle from '@/components/ui/base/DragHandle.vue'
import ExerciseHeader from './ExerciseHeader.vue'
import ExerciseCardActions from './ExerciseCardActions.vue'

// ======================
// COMPONENT OPTIONS
// ======================
defineOptions({ inheritAttrs: false })

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  exercise: Exercise
  exerciseVisibility?: boolean
  isReorderMode?: boolean
}

// ======================
// PROPS
// ======================
const props = defineProps<Props>()

// ======================
// EMITS
// ======================
const emit = defineEmits<{
  edit: []
  remove: []
  'change-color': [exercise: Exercise]
  'toggle-exercise': [visibility?: boolean]
  'toggle-track': []
  'toggle-reorder': []
}>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const popupStore = usePopupStore()
const workoutStateStore = useWorkoutStateStore()
const { activeDayId } = useDaySelection()

// ======================
// REACTIVE STATE
// ======================
const menuButton = ref<HTMLElement | null>(null)

// ======================
// COMPUTED
// ======================
const popupId = computed(() => `exercise-actions-${props.exercise.id}`)

// ======================
// METHODS
// ======================
function handleToggleTrackVisibility(trackId: number) {
  if (!activeDayId) return
  workoutStateStore.toggleTrackVisibility(activeDayId.value!, trackId)
}

function handleDataUpdated(data: ProgressData) {
  const track = props.exercise.progressTracks?.find((t) => t.id === data.progressTrackId)
  if (track && track.progressData && track.progressData[0]) {
    track.progressData[0] = data
  }

  handleAllSetsUpdated()
}

function handleAllSetsUpdated() {
  const notUpdatedSets = props.exercise.progressTracks?.some((track) => {
    const createdAt = track.progressData?.[0]?.createdAt
    if (!createdAt) return true

    const today = new Date().toDateString()
    const dataDate = new Date(createdAt).toDateString()
    return dataDate !== today
  })

  if (!notUpdatedSets) {
    console.log('All sets updated for today, collapsing exercise')
    emit('toggle-exercise', false)
  }
}

// ======================
// LIFECYCLE HOOKS
// ======================
onMounted(() => {
  handleAllSetsUpdated()
})
</script>
