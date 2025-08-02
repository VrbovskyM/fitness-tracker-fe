<template>
    <Modal :modal-id="'create-edit-workout-exercise'" modal-class="w-full h-full max-w-none max-h-none m-0 rounded-none">
        <div class="h-full flex flex-col bg-gray-900">
            <!-- Header -->
            <div class="flex gap-3 items-center px-5 py-4 border-b border-gray-700/50 relative">
                <div class="relative w-full">
                    <input v-model="exerciseSearch" @focus="showExerciseSelector = true" @blur="handleBlur"
                        class="w-full bg-gray-700 text-white rounded-lg px-4 py-2 pl-12 border border-gray-600 focus:border-blue-500 focus:outline-none"
                        :placeholder="currentExercise ? `Current: ${currentExercise.name}` : 'Search for exercise...'" />
                    <SearchIcon class-name="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />

                    <!-- Exercise Dropdown -->
                    <div v-if="showExerciseSelector"
                        class="absolute top-full left-0 right-0 mt-1 bg-gray-800 rounded-lg border border-gray-700/50 shadow-xl max-h-80 overflow-y-auto z-50">
                        <!-- Create Own Exercise Option -->
                        <div @mousedown="createOwnExercise"
                            class="flex items-center gap-3 p-3 hover:bg-gray-700/50 cursor-pointer transition-colors border-b border-gray-700/30">
                            <div class="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                                <PlusIcon class-name="w-5 h-5 text-white" />
                            </div>
                            <div class="flex-1">
                                <h4 class="font-medium text-white">Create Own Exercise</h4>
                                <p class="text-sm text-gray-400">Add a custom exercise</p>
                            </div>
                        </div>

                        <!-- Exercise List -->
                        <div class="space-y-1 p-1">
                            <div v-for="exercise in filteredSystemExercises" :key="exercise.id"
                                @mousedown="selectExercise(exercise)"
                                class="flex items-center gap-3 p-2 hover:bg-gray-700/50 rounded-lg cursor-pointer transition-colors"
                                :class="{ 'bg-blue-900/30': exercise.id === currentExercise?.id }">
                                <!-- Exercise Image -->
                                <ExerciseImage :image-url="exercise.imageUrl" :name="exercise.name" size="medium" />

                                <div class="flex-1">
                                    <h4 class="font-medium text-white text-sm">{{ exercise.name }}</h4>
                                    <p class="text-xs text-gray-400">System Exercise</p>
                                </div>

                                <CheckIcon v-if="exercise.id === currentExercise?.id" class-name="w-4 h-4 text-blue-400" />
                            </div>
                        </div>
                    </div>
                </div>
                <div class="flex gap-2">
                    <button @click="$emit('close')"
                        class="px-4 py-2 text-gray-400 bg-gray-700 hover:bg-gray-600 border border-gray-600 rounded-lg transition-colors">
                        Cancel
                    </button>
                    <SaveButton variant="primary" size="medium" :on-save="handleSave" />
                </div>
            </div>

            <!-- Content -->
            <div class="px-5 py-6 overflow-y-auto flex-1 space-y-6">
                <!-- Exercise Info Section -->
                <div class="space-y-6">
                    <!-- Current Exercise Display -->
                    <div class="bg-gray-800/40 rounded-lg border border-gray-700/50 p-4">

                        <div class="flex gap-4 mb-4">
                            <!-- Exercise Image -->
                            <ExerciseImage :image-url="currentExercise?.imageUrl"
                                :name="currentExercise?.name || 'Exercise'" size="large" />

                            <!-- Exercise Info -->
                            <div class="flex-1 relative">
                                <!-- Gradient background that fades to transparent -->
                                <div class="absolute inset-0 bg-gradient-to-r from-purple-900/20 to-transparent rounded-lg">
                                </div>

                                <div class="relative px-3 py-2">
                                    <h3 class="text-lg font-semibold text-white mb-1">{{ currentExercise?.name }}</h3>
                                    <p class="text-gray-400 text-sm">System Exercise</p>
                                </div>
                            </div>
                        </div>

                        <!-- Exercise Note -->
                        <div>
                            <label class="block text-sm font-medium text-gray-300 mb-2">Exercise Notes</label>
                            <textarea v-model="exerciseNote"
                                class="w-full bg-gray-700 text-white rounded-lg px-3 py-2 border border-gray-600 focus:border-blue-500 focus:outline-none resize-none"
                                rows="1"
                                placeholder="Add notes about this exercise (form cues, modifications, etc.)"></textarea>
                        </div>
                    </div>

                    <!-- Progress Tracks Section -->
                    <div>

                        <!-- Progress Tracks List -->
                        <div v-if="progressTracks.length > 0" class="space-y-6 mb-6">
                            <div v-for="(track, index) in progressTracks" :key="track.id">
                                <div class="bg-gray-800/40 rounded p-1.5 mb-1 border border-gray-700/50 relative">

                                    <div class="flex justify-between gap-3 mb-3 align-center items-center">
                                        <!-- Set name -->
                                        <input v-model="track.name"
                                            class="w-64 bg-gray-700 text-white text-sm font-medium px-3 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                                            placeholder="Set name (e.g., Working Set, Warm-up)" />

                                        <button @click="removeTrack(index)"
                                            class=" p-1.5 hover:bg-red-900/50 text-red-400 hover:text-red-300 rounded-lg transition-colors">
                                            <TrashIcon class-name="w-5 h-5" />
                                        </button>
                                    </div>

                                    <!-- Weight and Reps Row -->
                                    <div class="w-48 flex gap-3 items-center mb-3">
                                        <div class="flex items-center gap-2">
                                            <input type="number" v-model="track.weight"
                                                class="w-28 bg-gray-700 text-white text-sm px-2 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none text-center"
                                                placeholder="0" />
                                            <span class="text-gray-400 text-sm">kg</span>
                                        </div>

                                        <span class="text-gray-400 text-sm">×</span>

                                        <div class="flex items-center gap-2">
                                            <input type="number" v-model="track.reps"
                                                class="w-22 bg-gray-700 text-white text-sm px-2 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none text-center"
                                                placeholder="0" />
                                            <span class="text-gray-400 text-sm">reps</span>
                                        </div>
                                    </div>

                                    <!-- Notes -->
                                    <div>
                                        <input type="text" v-model="track.note"
                                            class="w-full bg-gray-700 text-white text-sm px-3 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                                            placeholder="Add note (RPE, form notes, etc.)" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Add Set Button - Always at bottom -->
                        <button @click="addNewTrack" :class="[
                            'w-full px-4 py-3 rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2',
                            getSecondaryButtonColors('purple')
                        ]">
                            <PlusIcon class-name="w-4 h-4" />
                            Add Set
                        </button>

                        <!-- Empty State -->
                        <div v-if="progressTracks.length === 0" class="text-center py-12 mb-4">
                            <div class="text-4xl mb-3 opacity-50">🏋️</div>
                            <h3 class="text-lg font-semibold text-gray-400 mb-2">No sets yet</h3>
                            <p class="text-gray-500 text-sm">Add your first set to get started</p>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Create Exercise Modal -->
            <Modal :modal-id="'create-exercise'" modal-class="max-w-2xl">
                <CreateExerciseForm @cancel="handleCloseCreateExercise" @created="handleCreateExercise" />
            </Modal>
        </div>
    </Modal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { WorkoutExercise } from '@/models/WorkoutExerciseModel';
import type { ProgressTrack } from '@/models/ProgressTrackModel';
import type { Exercise } from '@/models/ExerciseModel';
import SaveButton from '@/components/ui/SaveButton.vue'
import ExerciseImage from '@/components/exercise/ExerciseImage.vue'
import CreateExerciseForm from '@/components/forms/CreateExerciseForm.vue'
import Modal from '@/components/ui/Modal.vue'
import { SearchIcon, PlusIcon, TrashIcon, CheckIcon } from '@/components/icons'
import { useTheme } from '@/composables/useTheme'
import { useModalStore } from '@/stores/modalStore'
import { mockData } from '@/mocks'
import { WorkoutExerciseService } from '@/services/WorkoutExerciseService';
import { DexieWorkoutExerciseRepository } from '@/repositories/dexie/DexieWorkoutExerciseRepository';

interface Props {
    show: boolean
    workoutExercise?: WorkoutExercise | null
    exerciseDayId?: number
}

interface Emits {
    close: []
    saved: [workoutExercise: WorkoutExercise]
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const { getSecondaryButtonColors } = useTheme()
const modalStore = useModalStore()

// State
const currentWorkoutExercise = ref<WorkoutExercise | null>(null)
const currentExercise = ref<Exercise | null>(null)
const exerciseNote = ref<string>('')
const progressTracks = ref<ProgressTrack[]>([])
const showExerciseSelector = ref(false)
const exerciseSearch = ref('')

// Mock system exercises (replace with API call)
const systemExercises = ref<Exercise[]>(mockData.exercises)

// Computed
const isNewExercise = computed(() => !props.workoutExercise)

const filteredSystemExercises = computed(() => {
    if (!exerciseSearch.value) return systemExercises.value
    return systemExercises.value.filter(exercise =>
        exercise.name.toLowerCase().includes(exerciseSearch.value.toLowerCase())
    )
})

// Watch for prop changes to sync with modal store
watch(() => props.show, (newShow) => {
    if (newShow) {
        modalStore.open('create-edit-workout-exercise')
        initializeForm()
    } else {
        modalStore.close('create-edit-workout-exercise')
    }
})

// Watch for modal store changes to emit close event
watch(() => modalStore.modals['create-edit-workout-exercise'], (isOpen) => {
    if (!isOpen && props.show) {
        emit('close')
    }
})

const initializeForm = () => {
    if (props.workoutExercise) {
        // Editing existing exercise
        currentWorkoutExercise.value = props.workoutExercise
        currentExercise.value = props.workoutExercise.exercise || null
        exerciseNote.value = props.workoutExercise.note || ''
        progressTracks.value = [...(props.workoutExercise.progressTracks || [])]
    } else {
        // Creating new exercise
        currentWorkoutExercise.value = null
        currentExercise.value = null
        exerciseNote.value = ''
        progressTracks.value = []
        // Automatically show exercise selector for new exercises
        showExerciseSelector.value = true
    }
}

const handleSave = async (): Promise<boolean> => {
    try {
        // Validate that we have an exercise selected
        if (!currentExercise.value) {
            console.error('No exercise selected')
            return false
        }

        if (!props.exerciseDayId) {
            console.error('No exercise day ID provided')
            return false
        }

        const workoutExerciseService = new WorkoutExerciseService(new DexieWorkoutExerciseRepository())
        
        if (isNewExercise.value) {
            // Creating a new exercise
            const newWorkoutExerciseInput = {
                exerciseId: currentExercise.value.id,
                exerciseDayId: props.exerciseDayId,
                order: 0, // TODO: Calculate proper order
                color: undefined,
                note: exerciseNote.value,
                progressTracks: progressTracks.value
            }

            const newWorkoutExercise = await workoutExerciseService.create(newWorkoutExerciseInput)
            emit('saved', newWorkoutExercise)
        } else {
            // Updating existing exercise
            if (currentWorkoutExercise.value) {
                const updatedWorkoutExercise = await workoutExerciseService.update(
                    currentWorkoutExercise.value.id,
                    {
                        exerciseId: currentExercise.value.id,
                        exercise: currentExercise.value,
                        note: exerciseNote.value,
                        progressTracks: progressTracks.value
                    }
                )
                emit('saved', updatedWorkoutExercise)
            }
        }

        emit('close')
        return true
    } catch (error) {
        console.error('Save failed:', error)
        return false
    }
}

const addNewTrack = () => {
    const newTrack: ProgressTrack = {
        id: Date.now(), // temp ID
        workoutExerciseId: currentWorkoutExercise.value?.id || 0,
        name: `Set ${progressTracks.value.length + 1}`,
        weight: 0,
        reps: 0,
        note: ''
    }
    progressTracks.value.push(newTrack)
}

const removeTrack = (index: number) => {
    progressTracks.value.splice(index, 1)
}

const selectExercise = (exercise: Exercise) => {
    // Update the current exercise
    currentExercise.value = exercise

    // Update the workout exercise to use the new exercise
    if (currentWorkoutExercise.value) {
        currentWorkoutExercise.value.exercise = exercise
    }

    showExerciseSelector.value = false
    exerciseSearch.value = '' // Clear search
    console.log('Exercise replaced with:', exercise.name)
}

const handleBlur = () => {
    // Use setTimeout to allow click events to fire before hiding dropdown
    setTimeout(() => {
        showExerciseSelector.value = false
    }, 150)
}

const createOwnExercise = () => {
    console.log('Create own exercise clicked')
    modalStore.open('create-exercise')
    showExerciseSelector.value = false
}

const handleCreateExercise = (newExercise: Partial<Exercise>) => {
    // Create a proper exercise object with an ID
    const exercise: Exercise = {
        id: Date.now(), // Generate unique ID
        userId: mockData.users[0].id,
        name: newExercise.name || 'New Exercise',
        description: newExercise.description,
        imageUrl: newExercise.imageUrl,
        muscleGroups: newExercise.muscleGroups || [],
    }

    // Add the new exercise to the system exercises list
    systemExercises.value.unshift(exercise)

    // Automatically select the newly created exercise
    selectExercise(exercise)

    console.log('New exercise created and selected:', exercise.name)
    modalStore.close('create-exercise')
}
</script>
