<template>
    <div class="h-full flex flex-col">
        <!-- Days Navigation (Horizontal) - Fixed -->
        <DaysNavigation :days="exerciseDays" :active-day-id="activeDayId" @select-day="handleDaySelect"
            @add-day="handleAddDay" />

        <!-- Exercises List -->
        <div class="px-5 py-6 overflow-y-auto flex-1">

            <div v-if="activeDay && activeDayId" class="space-y-3">
                <!-- Reorder Mode Instructions -->
                <ReorderHeader v-model="isReorderMode" title="Reorder Mode Active"
                    description="Drag exercises to reorder them" />

                <draggable v-model="localExercises" item-key="id" :disabled="!isReorderMode" tag="div" class="space-y-3"
                    ghost-class="ghost-exercise" chosen-class="chosen-exercise" drag-class="drag-exercise">
                    <template #item="{ element, index }">
                        <div class="relative">
                            <ExerciseCard :workoutExercise="element" :show-progress="getShowProgress()"
                                :show-sets="getExerciseSetVisibility(element.id)" :is-reorder-mode="isReorderMode"
                                @edit="!isReorderMode && handleEditExercise(element)"
                                @delete="!isReorderMode && handleDeleteExercise(element.id)"
                                @toggle-sets="!isReorderMode && handleToggleExerciseSets(element.id)"
                                @change-color="!isReorderMode && handleChangeExerciseColor(element.id, $event)"
                                @toggle-reorder="handleToggleReorder" />

                            <!-- Modern divider between exercises -->
                            <div v-if="index < localExercises.length - 1" class="flex items-center justify-center my-6">
                                <div
                                    class="flex-1 h-px bg-gradient-to-r from-transparent via-gray-700/50 to-transparent">
                                </div>
                                <div class="mx-4 w-2 h-2 rounded-full bg-gray-700/60"></div>
                                <div
                                    class="flex-1 h-px bg-gradient-to-r from-transparent via-gray-700/50 to-transparent">
                                </div>
                            </div>
                        </div>
                    </template>
                </draggable>
            </div>

            <!-- Add Exercise Button-->
            <div v-if="activeDay" class="mt-6">
                <button @click="handleAddExercise" :class="[
                    'w-full px-4 py-3 rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2',
                    getSecondaryButtonColors('purple')
                ]">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Add Exercise
                </button>
            </div>

            <!-- Empty State - No Exercises -->
            <div v-if="activeDay && (!activeDay.exercises || activeDay.exercises.length === 0)"
                class="text-center py-16">
                <div class="text-6xl mb-4 opacity-50">💪</div>
                <h3 class="text-lg font-semibold text-gray-400 mb-2">No exercises yet</h3>
                <p class="text-gray-500 text-sm">Add your first exercise to get started</p>
            </div>
        </div>
    </div>
</template>
<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import draggable from 'vuedraggable'
import DaysNavigation from '@/components/workout/DaysNavigation.vue'
import ExerciseCard from '@/components/workout/ExerciseCard.vue'
import ReorderHeader from '@/components/ui/ReorderHeader.vue'
import { useTheme } from '@/composables/useTheme'
import { useSortable } from '@/composables/useSortable'
import { useWorkoutStore } from '@/stores/workout'
import type { WorkoutExercise } from '@/models/WorkoutExerciseModel';
import type { ExerciseDay } from '@/models/ExerciseDayModel';
import mockData from '@/mocks'
import type { TrainingPlan } from '@/models/TrainingPlanModel'
import { DexieExerciseDayRepository } from '@/repositories/dexie/DexieExerciseDayRepository'
import { ExerciseDayService } from '@/services/ExerciseDayService'
import { TrainingPlanService } from '@/services/TrainingPlanService'
import { DexieTrainingPlanRepository } from '@/repositories/dexie/DexieTrainingPlanRepository'

const route = useRoute()
const router = useRouter()
const workoutStore = useWorkoutStore()
const { getSecondaryButtonColors } = useTheme()

// Reactive
const showDayProgress = ref<Record<number, boolean>>({})
const exerciseVisibility = ref<Record<number, boolean>>({})
const isReorderMode = ref<boolean>(false)
const trainingPlan = ref<TrainingPlan | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)

// Computed
const trainingPlanId = computed(() => Number(route.params.id))
const exerciseDays = computed(() => trainingPlan.value?.exerciseDays ?? [])
const activeDayId = computed({
    get: () => trainingPlanId.value ? workoutStore.getActiveDayId(trainingPlanId.value) : null,
    set: (value) => {
        if (value != null && trainingPlanId.value) {
            workoutStore.setActiveDayId(trainingPlanId.value, value)
        }
    }
})
const activeDay = computed(() => {
    if (!activeDayId.value) return null
    return trainingPlan.value?.exerciseDays?.find(day => day.id === activeDayId.value) || null
})

// Use the sortable composable for exercise reordering (after activeDay is defined)
const { localItems: localExercises } = useSortable({
    sourceData: () => activeDay.value?.exercises || [],
    onReorder: (reorderedExercises) => {
        handleReorderExercises(reorderedExercises)
    }
})

// Methods
const handleDaySelect = (dayId: number) => {
    if (activeDayId.value === dayId) {
        // Toggle day progress visibility if clicking the same day
        const currentDayProgress = showDayProgress.value[dayId] ?? true
        showDayProgress.value[dayId] = !currentDayProgress

        if (showDayProgress.value[dayId]) {
            // If we're showing the day again, reset exercise visibility for this day's exercises
            if (activeDay.value?.exercises) {
                activeDay.value.exercises.forEach((exercise: WorkoutExercise) => {
                    delete exerciseVisibility.value[exercise.id]
                })
            }
        } else {
            // If we're hiding the day, explicitly set all exercises to false for this day
            if (activeDay.value?.exercises) {
                activeDay.value.exercises.forEach((exercise: WorkoutExercise) => {
                    exerciseVisibility.value[exercise.id] = false
                })
            }
        }
    } else {
        activeDayId.value = dayId
    }
}

const handleToggleExerciseSets = (exerciseId: number) => {
    const currentState = exerciseVisibility.value[exerciseId] ?? true
    exerciseVisibility.value[exerciseId] = !currentState
}

// Handle toggle reorder mode from ExerciseCard
const handleToggleReorder = () => {
    isReorderMode.value = !isReorderMode.value
}

// Function to determine if exercise sets should be visible
const getExerciseSetVisibility = (exerciseId: number): boolean => {
    // Get individual exercise visibility state
    const individualVisibility = exerciseVisibility.value?.[exerciseId]

    // If individual exercise visibility is explicitly set, use that
    if (individualVisibility !== undefined) {
        return individualVisibility
    }

    // Otherwise, use day-level visibility (default to true if not set)
    return activeDayId.value ? (showDayProgress.value[activeDayId.value] ?? true) : true
}

// Function to get show progress state
const getShowProgress = () => {
    return activeDayId.value ? (showDayProgress.value[activeDayId.value] ?? true) : true
}

const handleAddDay = (name: string) => {
    console.log('Add new day:', name)
    // TODO: Implement day creation logic with useWorkoutActions
}

const handleAddExercise = () => {
    workoutStore.clearCurrentWorkoutExercise()

    if (activeDayId.value) {
        workoutStore.setActiveDayId(trainingPlanId.value!, activeDayId.value)
    }

    router.push({
        name: 'ExerciseEdit',
        query: {
            trainingPlanId: trainingPlan.value!.id.toString(),
            dayId: activeDayId.value?.toString()
        }
    })
}

const handleEditExercise = (exercise: WorkoutExercise) => {
    workoutStore.setCurrentWorkoutExercise(exercise)

    if (activeDayId.value) {
        workoutStore.setActiveDayId(trainingPlanId.value!, activeDayId.value)
    }

    router.push({ name: 'ExerciseEdit' })
}

const handleDeleteExercise = (exerciseId: number) => {
    console.log('Delete exercise:', exerciseId)
    // TODO: Show confirmation dialog
}

const handleChangeExerciseColor = (exerciseId: number, color: string) => {
    console.log('TrainingPlanDetailView: Changing color for exercise:', exerciseId, 'to:', color)
    // Find and update the exercise color in the current trainingPlan data
    if (activeDay.value?.exercises) {
        const exercise = activeDay.value.exercises.find((ex: WorkoutExercise) => ex.id === exerciseId)
        if (exercise) {
            console.log('TrainingPlanDetailView: Found exercise, updating color from:', exercise.color, 'to:', color)
            exercise.color = color
            console.log(`Updated exercise ${exerciseId} color to ${color}`)
            // TODO: Save to API when connected
        } else {
            console.error('TrainingPlanDetailView: Exercise not found with ID:', exerciseId)
        }
    } else {
        console.error('TrainingPlanDetailView: No active day or exercises found')
    }
}

const handleReorderExercises = (reorderedExercises: WorkoutExercise[]) => {
    if (activeDay.value) {
        activeDay.value.exercises = reorderedExercises
    }
}

// Fetch training plan data
const fetchTrainingPlan = async () => {
    try {
        loading.value = true
        error.value = null

        const idk = new ExerciseDayService(new DexieExerciseDayRepository())
        const idk2 = idk.getAll()
        const trainingPlanService = new TrainingPlanService(new DexieTrainingPlanRepository())
        const planId = trainingPlanId.value!
        const plan = await trainingPlanService.get(planId)

        if (!plan) {
            error.value = 'Training plan not found'
            return
        }
        
        trainingPlan.value = plan
        
        initializeActiveDay()
        
    } catch (err) {
        error.value = 'Failed to load training plan'
        console.error('Error fetching training plan:', err)
    } finally {
        loading.value = false
    }
}

const initializeActiveDay = () => {
    const planId = trainingPlan.value!.id
    
    if (!workoutStore.getActiveDayId(planId)) {
        const firstDay = trainingPlan.value!.exerciseDays?.[0] ?? undefined
        if (firstDay !== undefined) {
            workoutStore.setActiveDayId(planId, firstDay.id)
        }
    }
}

onMounted(async () => {
    if (!route.params.id) {
        error.value = 'Training plan ID is required'
        return
    }

    await fetchTrainingPlan()
    checkForExerciseUpdate()
})

watch(() => route.fullPath, () => {
    checkForExerciseUpdate()
})

/* 
* Check for updates to the current workout exercise
* This is used to update the exercise in the active day if it was edited
*/
const checkForExerciseUpdate = () => {
    const updatedExercise = workoutStore.currentWorkoutExercise
    if (!updatedExercise || !activeDay.value || !activeDay.value.exercises) return

    const existingIndex = activeDay.value.exercises.findIndex((ex: WorkoutExercise) => ex.id === updatedExercise.id)

    if (existingIndex >= 0) {
        activeDay.value.exercises[existingIndex] = updatedExercise
        workoutStore.clearCurrentWorkoutExercise()
    }
}
</script>

<style scoped>
.ghost-exercise {
    opacity: 0.5;
    background: rgba(59, 130, 246, 0.1);
    border: 2px dashed rgba(59, 130, 246, 0.3);
}

.chosen-exercise {
    transform: rotate(2deg);
}

.drag-exercise {
    opacity: 1;
    transform: rotate(2deg);
    z-index: 1000;
}
</style>