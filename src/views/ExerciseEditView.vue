<template>
    <div class="h-full flex flex-col bg-gray-900">

        <!-- Exercise Search Bar -->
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
            <div class="flex justify-end">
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
        <Modal :is-open="showCreateExerciseModal" @close="showCreateExerciseModal = false"
            modal-class="max-w-lg w-full mx-4">
            <CreateExerciseForm @save="handleCreateExercise" @cancel="showCreateExerciseModal = false" />
        </Modal>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { WorkoutExercise } from '@/models/WorkoutExerciseModel';
import type { ProgressTrack as ProgressTrackType } from '@/models/ProgressTrackModel';
import type { Exercise } from '@/models/ExerciseModel';
import type { User } from '@/models/UserModel';
import type { MuscleGroup } from '@/models/MuscleGroupModel';
import AppHeader from '@/components/layout/AppHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import SaveButton from '@/components/ui/SaveButton.vue'
import ExerciseImage from '@/components/exercise/ExerciseImage.vue'
import CreateExerciseForm from '@/components/forms/CreateExerciseForm.vue'
import Modal from '@/components/ui/Modal.vue'
import { SearchIcon, PlusIcon, TrashIcon, CheckIcon } from '@/components/icons'
import { useTheme } from '@/composables/useTheme'
import { mockData } from '@/mocks'
import { useWorkoutStore } from '@/stores/workout'

const route = useRoute()
const router = useRouter()
const { getSecondaryButtonColors } = useTheme()
const workoutStore = useWorkoutStore()

// State
const currentWorkoutExercise = ref<WorkoutExercise | null>(null)
const currentExercise = ref<Exercise | null>(null)
const exerciseNote = ref('')
const progressTracks = ref<ProgressTrackType[]>([])
const showExerciseSelector = ref(false)
const exerciseSearch = ref('')
const showCreateExerciseModal = ref(false)

// New exercise creation state
const isNewExercise = ref(false)
const trainingPlanId = ref<number | null>(null)
const dayId = ref<number | null>(null)

// Mock system exercises (replace with API call)
const systemExercises = ref<Exercise[]>(mockData.exercises)

// Computed
const filteredSystemExercises = computed(() => {
    if (!exerciseSearch.value) return systemExercises.value
    return systemExercises.value.filter(exercise =>
        exercise.name.toLowerCase().includes(exerciseSearch.value.toLowerCase())
    )
})

const handleSave = async (): Promise<boolean> => {
    try {
        // Validate that we have an exercise selected
        if (!currentExercise.value) {
            console.error('No exercise selected')
            return false
        }

        if (isNewExercise.value) {
            // Creating a new exercise
            const newWorkoutExercise: WorkoutExercise = {
                id: Date.now(), // Generate new ID
                exercise: currentExercise.value,
                user: mockData.users[0], // TODO: Get current user
                note: exerciseNote.value,
                order: 0, // Will be set properly when added to day
                color: undefined,
                progressTracks: progressTracks.value
            }

            // Store the new exercise for the parent component to pick up
            workoutStore.setCurrentWorkoutExercise(newWorkoutExercise)

            console.log('Creating new exercise:', {
                exerciseId: currentExercise.value.id,
                exerciseName: currentExercise.value.name,
                note: exerciseNote.value,
                progressTracks: progressTracks.value.length,
                trainingPlanId: trainingPlanId.value,
                dayId: dayId.value
            })
        } else {
            // Updating existing exercise
            if (currentWorkoutExercise.value) {
                const updatedWorkoutExercise = {
                    ...currentWorkoutExercise.value,
                    exercise: currentExercise.value,
                    note: exerciseNote.value,
                    progressTracks: progressTracks.value
                }

                // Update the store
                workoutStore.setCurrentWorkoutExercise(updatedWorkoutExercise)

                console.log('Updating existing exercise:', {
                    workoutExerciseId: updatedWorkoutExercise.id,
                    exerciseId: currentExercise.value.id,
                    note: exerciseNote.value,
                    progressTracks: progressTracks.value.length
                })
            }
        }

        // TODO: Save to API
        router.go(-1)
        return true
    } catch (error) {
        console.error('Save failed:', error)
        return false
    }
}

const addNewTrack = () => {
    const newTrack: ProgressTrackType = {
        id: Date.now(), // temp ID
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

const closeExerciseSelector = () => {
    showExerciseSelector.value = false
    exerciseSearch.value = '' // Clear search when closing
}

const handleBlur = () => {
    // Use setTimeout to allow click events to fire before hiding dropdown
    setTimeout(() => {
        showExerciseSelector.value = false
    }, 150)
}

const createOwnExercise = () => {
    console.log('Create own exercise clicked')
    showCreateExerciseModal.value = true
    showExerciseSelector.value = false
}

const handleCreateExercise = (newExercise: Partial<Exercise>) => {
    // Create a proper exercise object with an ID
    const exercise: Exercise = {
        id: Date.now(), // Generate unique ID
        user: mockData.users[0],
        name: newExercise.name || 'New Exercise',
        description: newExercise.description,
        imageUrl: newExercise.imageUrl,
        muscleGroups: newExercise.muscleGroups || [],
        ...newExercise
    } as Exercise

    // Add the new exercise to the system exercises list
    systemExercises.value.unshift(exercise)

    // Automatically select the newly created exercise
    selectExercise(exercise)

    console.log('New exercise created and selected:', exercise.name)
    showCreateExerciseModal.value = false
}

// Load exercise data on mount
onMounted(() => {
    // Check if we're creating a new exercise or editing existing one
    if (workoutStore.currentWorkoutExercise) {
        // Editing existing exercise
        const workoutExercise = workoutStore.currentWorkoutExercise
        currentWorkoutExercise.value = workoutExercise
        currentExercise.value = workoutExercise.exercise
        exerciseNote.value = workoutExercise.note
        progressTracks.value = [...workoutExercise.progressTracks]
        isNewExercise.value = false

        console.log(`Editing existing exercise: ${workoutExercise.exercise.name} (WorkoutExercise ID: ${workoutExercise.id})`)
    } else {
        // Creating new exercise
        isNewExercise.value = true

        // Get training plan and day info from query params
        trainingPlanId.value = route.query.trainingPlanId ? parseInt(route.query.trainingPlanId as string) : null
        dayId.value = route.query.dayId ? parseInt(route.query.dayId as string) : null

        // Initialize empty state for new exercise
        currentWorkoutExercise.value = null
        currentExercise.value = null
        exerciseNote.value = ''
        progressTracks.value = []

        console.log(`Creating new exercise for training plan ${trainingPlanId.value}, day ${dayId.value}`)

        // Automatically show exercise selector for new exercises
        showExerciseSelector.value = true
    }
})
</script>