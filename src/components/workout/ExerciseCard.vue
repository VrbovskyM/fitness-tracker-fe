<template>
    <div v-bind="$attrs" class="">
        <!-- Exercise Header -->
        <div class="flex gap-4 mb-2">
            <!-- Drag Handle (only visible in reorder mode) -->
            <div v-if="isReorderMode" class="drag-handle text-gray-400 hover:text-gray-300 mt-4 cursor-grab">
                <DragHandle />
            </div>

            <!-- Exercise Image -->
            <div class="w-16 h-16 bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0">
                <img :src="workoutExercise.exercise?.imageUrl || '/default-exercise.png'"
                    :alt="workoutExercise.exercise?.name || 'No name'" class="w-full h-full object-cover rounded-lg">
            </div>

            <!-- Exercise Info -->
            <div class="flex-1 relative cursor-pointer hover:bg-white/5 rounded-lg transition-colors"
                :class="{ 'pointer-events-none': isReorderMode }" @click="!isReorderMode && $emit('toggle-sets')">
                <!-- Gradient background that fades to transparent -->
                <div class="absolute inset-0 rounded-lg" :style="exerciseGradientBg"></div>

                <div class="relative px-3 py-2">
                    <h3 class="text-lg font-semibold text-white mb-1">{{ workoutExercise.exercise?.name || "No name" }}</h3>
                    <p class="text-gray-400 text-sm leading-relaxed">{{ workoutExercise.note }}</p>
                </div>
            </div>

            <!-- Menu Button -->
            <button ref="menuButton" @click="showMenu = !showMenu"
                class="text-gray-400 hover:text-gray-300 p-1 rounded-lg hover:bg-gray-700 transition-colors h-8">
                ⋯
            </button>
        </div>

        <!-- Progress Tracks -->
        <Transition enter-active-class="transition-all duration-300 ease-in-out"
            leave-active-class="transition-all duration-300 ease-in-out"
            enter-from-class="opacity-0 max-h-0 transform -translate-y-2"
            enter-to-class="opacity-100 max-h-96 transform translate-y-0"
            leave-from-class="opacity-100 max-h-96 transform translate-y-0"
            leave-to-class="opacity-0 max-h-0 transform -translate-y-2">
            <div v-if="showSets && workoutExercise.progressTracks && workoutExercise.progressTracks.length > 0"
                class="bg-gray-900/50 rounded-lg overflow-hidden">
                <div class="space-y-2">
                    <ProgressTrack v-for="track in workoutExercise.progressTracks" :key="track.id" :track="track" />
                </div>
            </div>
        </Transition>

        <!-- Dropdown Menu -->
        <PopupMenu :show="showMenu" :trigger-element="menuButton" position="bottom-right" @close="showMenu = false">
            <PopupItem label="Edit Exercise" @click="handleEditExercise">
                <template #icon>
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                </template>
            </PopupItem>

            <PopupItem label="Change Color" @click="handleColorChange">
                <template #icon>
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM7 3H5a2 2 0 00-2 2v12a4 4 0 004 4h2a2 2 0 002-2V5a2 2 0 00-2-2zM9 9h.01M9 12h.01M9 15h.01M12 9h.01M12 12h.01M12 15h.01" />
                    </svg>
                </template>
            </PopupItem>

            <PopupItem label="Reorder Exercises" @click="handleToggleReorder">
                <template #icon>
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                    </svg>
                </template>
            </PopupItem>

            <PopupDivider />

            <PopupItem label="Delete Exercise" variant="danger" @click="$emit('delete'); showMenu = false">
                <template #icon>
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                </template>
            </PopupItem>
        </PopupMenu>

        <!-- Color Picker Modal -->
        <ColorPickerModal :is-open="showColorPicker" :exercise-name="workoutExercise.exercise?.name || 'Exercise'"
            :current-color="workoutExercise.color" @close="showColorPicker = false"
            @color-selected="handleColorSelected" />
    </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import type { WorkoutExercise } from '@/models/WorkoutExerciseModel';
import type { ProgressTrack as ProgressTrackType } from '@/models/ProgressTrackModel';
import ProgressTrack from '@/components/exercise/ProgressTrack.vue'
import PopupMenu from '@/components/ui/PopupMenu.vue'
import PopupItem from '@/components/ui/PopupItem.vue'
import PopupDivider from '@/components/ui/PopupDivider.vue'
import ColorPickerModal from '@/components/ui/ColorPickerModal.vue'
import DragHandle from '@/components/ui/DragHandle.vue'
import { useWorkoutStore } from '@/stores/workout'

defineOptions({
    inheritAttrs: false
})

const props = defineProps<{
    workoutExercise: WorkoutExercise
    showProgress?: boolean
    showSets?: boolean
    isReorderMode?: boolean
}>()

const emit = defineEmits<{
    edit: []
    delete: []
    'change-color': [color: string] // Just emit the hex color
    'toggle-sets': []
    'toggle-reorder': []
}>()

const router = useRouter()
const workoutStore = useWorkoutStore()
const showMenu = ref(false)
const showColorPicker = ref(false)
const menuButton = ref(null)

// Default colors for fallback when no custom color is set
const defaultColors = [
    '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899',
    '#06B6D4', '#F97316', '#6366F1', '#EF4444', '#14B8A6'
]

const exerciseGradientBg = computed(() => {
    // Use exercise's custom color or fallback to default
    const color = props.workoutExercise.color
    return {
        background: `linear-gradient(to right, ${color}99 0%, ${color}40 50%, transparent 100%)`
    }
})

// Methods
const handleEditExercise = () => {
    // Store the workout exercise in Pinia before navigation
    workoutStore.setCurrentWorkoutExercise(props.workoutExercise)

    // Navigate to edit view with simplified route
    router.push({ name: 'ExerciseEdit' })

    showMenu.value = false
}

const handleColorChange = () => {
    showColorPicker.value = true
    showMenu.value = false
}

const handleToggleReorder = () => {
    emit('toggle-reorder')
    showMenu.value = false
}

const handleColorSelected = (color: string) => {
    emit('change-color', color)
}
</script>
