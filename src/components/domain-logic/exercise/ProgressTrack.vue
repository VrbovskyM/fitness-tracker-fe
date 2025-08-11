<template>
  <div class="bg-gray-800/40 rounded p-1.5 mb-1 border border-gray-700/50">
    <!-- First Row: Set name and main inputs -->
    <div class="flex gap-2 items-center mb-1.5">
      <div class="font-medium text-white text-xs flex-1 truncate">{{ track.name }}</div>

      <div class="flex gap-1.5 items-center">
        <div class="w-14">
          <input
            id="weight-input"
            type="number"
            v-model="localWeight"
            class="w-full bg-gray-700 text-white text-xs font-normal px-2 py-1 rounded border border-gray-600 focus:border-blue-500 focus:outline-none text-center"
            placeholder="0"
          />
        </div>
        <span class="text-gray-400 text-xs">kg</span>

        <span class="text-gray-400 text-xs">×</span>

        <div class="w-12">
          <input
            id="reps-input"
            type="number"
            v-model="localReps"
            class="w-full bg-gray-700 text-white text-xs font-normal px-2 py-1 rounded border border-gray-600 focus:border-blue-500 focus:outline-none text-center"
            placeholder="0"
          />
        </div>
        <span class="text-gray-400 text-xs">reps</span>
        <AppButton
          class="ml-2 !px-3 !py-0.5"
          variant="primary"
          color="blue"
          :icon="CheckIcon"
          iconOnly
          @click="handleUpdate"
        >
          Save
        </AppButton>
      </div>
    </div>

    <!-- Second Row: Note and action -->
    <div class="flex gap-2 items-center">
      <input
        id="progress-note-input"
        type="text"
        v-model="localNote"
        class="flex-1 bg-gray-700 text-white text-xs font-normal px-2 py-1 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
        placeholder="Add note..."
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import type { ProgressTrack, ProgressData } from '@/models/ProgressTrackModel.ts'
import { progressApi } from '@/api/progressTrack.ts'
import SaveButton from '@/components/ui/SaveButton.vue'
import AppButton from '@/components/ui/base/AppButton.vue'
import CheckIcon from '../../icons/CheckIcon.vue'
import { ProgressTrackService } from '@/services/ProgressTrackService.ts'
import { useFlashStore } from '@/stores/flashStore.ts'
const props = defineProps<{
  track: ProgressTrack
}>()

const emits = defineEmits<{
  update: [progressData: ProgressData]
}>()
const flashStore = useFlashStore()
// Local reactive state for form inputs
// Get the latest progress data or default values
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
  try {
    // Update the progress track with the new data
    await progressTrackService.addData(progressData)
    flashStore.success('Progress updated successfully!')
    emits('update', progressData)
  } catch (error) {
    flashStore.error('Failed to update progress track')
  }
}
</script>
