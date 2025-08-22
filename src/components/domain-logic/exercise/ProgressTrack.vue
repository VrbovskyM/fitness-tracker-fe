<template>
  <div
    class="bg-gradient-to-br from-gray-800/60 to-gray-800/30 rounded-lg p-2 mb-1.5 border border-gray-700/30 shadow-sm hover:shadow-md transition-all duration-200 hover:border-gray-600/50"
  >
    <!-- Main content in single row -->
    <div class="flex items-center gap-2 mb-1.5">
      <!-- Set name - editable or display -->
      <div class="flex items-center gap-1.5 flex-1 min-w-0">
        <div
          class="w-1.5 h-1.5 rounded-full"
          :class="editSet ? 'bg-purple-400' : 'bg-blue-400'"
        ></div>

        <!-- Editable set name -->
        <input
          v-if="editSet"
          v-model="localSetName"
          class="flex-1 w-15 bg-gray-900/50 text-white text-sm font-medium px-2 py-1 rounded border border-gray-600/50 focus:border-purple-400 focus:outline-none transition-all"
          :class="editSet ? 'focus:border-purple-400' : 'focus:border-blue-400'"
          placeholder="Set name"
        />

        <!-- Display set name -->
        <span v-else class="font-medium text-white text-sm truncate">{{ track.name }}</span>
      </div>

      <!-- Weight input -->
      <div class="relative">
        <input
          type="number"
          v-model="localWeight"
          class="w-22 bg-gray-900/50 text-white text-md font-medium pl-1 pr-5 pt-0.5 rounded border border-gray-600/50 focus:outline-none text-center transition-all no-spinner"
          :class="editSet ? 'focus:border-purple-400' : 'focus:border-blue-400'"
          placeholder="0"
          step="0.01" min="0" value="0"
          @focus="($event.target as HTMLInputElement)?.select()"
        />
        <label class="absolute -top-2.5 left-1 bg-gray-800 px-1 text-xs text-gray-400"
          >Weight</label
        >
        <span class="absolute right-0.5 top-1/2 -translate-y-1/2 text-sm text-gray-500">kg</span>
      </div>

      <!-- Multiplication dot -->
      <div class="w-1 h-1 bg-gray-500 rounded-full"></div>

      <!-- Reps input -->
      <div class="relative">
        <input
          type="number"
          v-model="localReps"
          inputmode="numeric"
          class="w-16 bg-gray-900/50 text-white text-md font-medium px-1 pt-0.5 rounded border border-gray-600/50 focus:outline-none text-center transition-all no-spinner"
          :class="editSet ? 'focus:border-purple-400' : 'focus:border-blue-400'"
          placeholder="0"
          min="0" value="0"
          @focus="($event.target as HTMLInputElement)?.select()"
        />
        <label class="absolute -top-2.5 left-1 bg-gray-800 px-1 text-xs text-gray-400 text-sm"
          >Reps</label
        >
      </div>

      <!-- Action button - Save or Delete -->
      <button
        @click="handleAction"
        class="px-3 py-1.5 rounded transition-all duration-200 hover:shadow-md"
        :class="
          editSet
            ? 'bg-red-600/80 hover:bg-red-600 text-red-100'
            : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white'
        "
      >
        <TrashIcon v-if="editSet" class="w-3 h-3" />
        <CheckIcon v-else class="w-3 h-3" />
      </button>
    </div>

    <!-- Notes section -->
    <div class="relative">
      <input
        type="text"
        v-model="localNote"
        class="w-full bg-gray-900/30 text-white text-sm px-2 py-1 rounded border border-gray-600/30 focus:outline-none transition-all placeholder-gray-500 no-spinner"
        :class="editSet ? 'focus:border-purple-400' : 'focus:border-gray-500'"
        placeholder="Add note..."
      />
      <div class="absolute right-2 top-1/2 -translate-y-1/2">
        <svg class="w-3 h-3 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
          ></path>
        </svg>
      </div>
    </div>

    <!-- Progress indicator bar -->
    <div class="mt-1.5 h-0.5 bg-gray-700 rounded-full overflow-hidden">
      <div
        class="h-full transition-all duration-500"
        :class="
          editSet
            ? 'bg-gradient-to-r from-purple-400 to-purple-500'
            : 'bg-gradient-to-r from-blue-400 to-blue-500'
        "
      ></div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import type { ProgressTrack, ProgressData } from '@/models/ProgressTrackModel.ts'
import { CheckIcon, TrashIcon } from '../../icons'
import { ProgressTrackService } from '@/services/ProgressTrackService.ts'
import { handleAsync } from '@/utils/handleAsync'
const props = defineProps<{
  track: ProgressTrack
  editSet?: boolean
}>()

const emits = defineEmits<{
  update: [progressData: ProgressData]
  'update-progress-track': [track: ProgressTrack]
  'pop-progress-track': [id: number]
}>()
// Local reactive state for form inputs
// Get the latest progress data or default values
const localSetName = ref(props.track.name || '')
const localWeight = ref(0)
const localReps = ref(0)
const localNote = ref('')

// Function to update local values from props
const updateLocalValues = () => {
  const latestProgress = props.track.progressData?.[0]
  localWeight.value = latestProgress?.weight || 0
  localReps.value = latestProgress?.reps || 0
  localNote.value = latestProgress?.note || ''
}

// Initialize local values
updateLocalValues()

// Watch for changes in the track prop and update local values
watch(
  () => props.track.progressData?.[0],
  () => {
    updateLocalValues()
  },
  { deep: true },
)

watch([localSetName, localWeight, localReps, localNote], ([name, weight, reps, note]) => {
  props.track.name = name
  if (props.track.progressData && props.track.progressData[0]) {
    props.track.progressData[0].weight = weight
    props.track.progressData[0].reps = reps
    props.track.progressData[0].note = note
  }
})

function handleAction() {
  if (props.editSet) {
    emits('pop-progress-track', props.track.id)
  } else {
    handleUpdate()
  }
}

const handleUpdate = async (): Promise<void> => {
  const progressTrackService = new ProgressTrackService()
  const progressData: ProgressData = {
    id: -1,
    progressTrackId: props.track.id,
    weight: localWeight.value,
    reps: localReps.value,
    note: localNote.value,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
  await handleAsync(
    async () => {
      await progressTrackService.addData(progressData)
      emits('update', progressData)
    },
    {
      successMessage: 'Progress updated successfully!',
      errorMessage: 'Failed to update progress track',
    },
  )
}
</script>

<style scoped>
/* Hide number input spinners/arrows for Chrome, Safari, Edge, Opera */
input.no-spinner::-webkit-outer-spin-button,
input.no-spinner::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
/* Hide number input spinners/arrows for Firefox and standard */
input.no-spinner[type='number'] {
  appearance: textfield;
  -moz-appearance: textfield;
}
</style>
