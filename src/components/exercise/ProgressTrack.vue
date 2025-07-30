<template>
    <div class="bg-gray-800/40 rounded p-1.5 mb-1 border border-gray-700/50">
        <!-- First Row: Set name and main inputs -->
        <div class="flex gap-2 items-center mb-1.5">
            <div class="font-medium text-white text-xs flex-1 truncate">{{ track.name }}</div>

            <div class="flex gap-1.5 items-center">
                <div class="w-14">
                    <input type="number" v-model="localWeight"
                        class="w-full bg-gray-700 text-white text-xs font-normal px-2 py-1 rounded border border-gray-600 focus:border-blue-500 focus:outline-none text-center"
                        placeholder="0" />
                </div>
                <span class="text-gray-400 text-xs">kg</span>

                <span class="text-gray-400 text-xs">×</span>

                <div class="w-10">
                    <input type="number" v-model="localReps"
                        class="w-full bg-gray-700 text-white text-xs font-normal px-2 py-1 rounded border border-gray-600 focus:border-blue-500 focus:outline-none text-center"
                        placeholder="0" />
                </div>
                <span class="text-gray-400 text-xs">reps</span>
                <SaveButton size="small" variant="primary" :on-save="handleUpdate" />
            </div>
        </div>

        <!-- Second Row: Note and action -->
        <div class="flex gap-2 items-center">
            <input type="text" v-model="localNote"
                class="flex-1 bg-gray-700 text-white text-xs font-normal px-2 py-1 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                placeholder="Add note..." />
        </div>

    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { ProgressTrack } from '@/models/ProgressTrackModel';
import { progressApi } from '@/api/progressTrack'
import SaveButton from '@/components/ui/SaveButton.vue'

const props = defineProps<{
    track: ProgressTrack
}>()

// Local reactive state for form inputs
const localWeight = ref(props.track.weight || 0)
const localReps = ref(props.track.reps || 0)
const localNote = ref(props.track.note || '')

const handleUpdate = async (): Promise<boolean> => {
    // Simple API call - SaveButton handles all UI states
    const result = await progressApi.updateProgress({
        id: props.track.id,
        weight: localWeight.value,
        reps: localReps.value,
        note: localNote.value
    })

    return result.success
}
</script>