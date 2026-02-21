<template>
  <div v-bind="$attrs" class="">
    <!-- Exercise Header -->
    <div class="flex gap-4 mb-2">
      <!-- Drag Handle (only visible in reorder mode) -->
      <div
        v-if="isReorderMode"
        class="drag-handle text-gray-400 hover:text-gray-300 mt-4 cursor-grab"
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
            class="text-gray-400 hover:text-gray-300 p-3 rounded-md hover:bg-gray-700 transition-colors h-10 w-10 flex items-center justify-center"
          >
            ⋯
          </button>
        </template>
      </ExerciseHeader>
    </div>

    <!-- Progress Tracks with TransitionGroup -->
    <TransitionGroup
      name="progress-tracks"
      tag="div"
      class="mt-2"
      enter-active-class="transition-all duration-200 ease-in-out"
      leave-active-class="transition-all duration-200 ease-in-out"
      enter-from-class="opacity-0 max-h-0 -translate-y-2"
      enter-to-class="opacity-100 max-h-screen translate-y-0"
      leave-from-class="opacity-100 max-h-screen translate-y-0"
      leave-to-class="opacity-0 max-h-0 -translate-y-2"
    >
      <div
        v-if="exerciseVisibility && exercise.progressTracks && exercise.progressTracks.length > 0"
        key="progress-container"
        class="bg-gray-900/50 rounded-md overflow-hidden"
      >
        <div class="space-y-2">
          <ProgressTrack
            v-for="track in exercise.progressTracks"
            :key="`${track.id}-track`"
            :track="track"
            :track-visibility="workoutStateStore.getTrackVisibility(activeDayId!, track.id)"
            @toggle-track="handleToggleTrackVisibility(track.id)"
            @data-updated="handleDataUpdated"
          />
        </div>
      </div>
    </TransitionGroup>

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
