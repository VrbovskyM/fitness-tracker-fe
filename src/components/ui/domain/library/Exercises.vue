<template>
  <div class="space-y-4">
    <!-- Exercises List -->
    <div class="space-y-3">
      <div
        v-for="exercise in filteredExercises"
        :key="exercise.id"
        class="bg-gradient-to-br from-gray-800/60 to-gray-800/30 backdrop-blur-sm rounded-md border border-gray-700/30 hover:border-gray-600/50 hover:shadow-md transition-all duration-200 cursor-pointer items-center all"
        @click=" !managingExercise ? selectExercise(exercise) : emit('exercise-selected', exercise) "
      >
        <div class="flex items-center gap-3 p-2">
          <!-- Exercise Image -->
          <ExerciseImage
            :gifUrl="exercise.exerciseTemplate?.gifUrl"
            :name="exercise.exerciseTemplate!.name"
          />

          <!-- Exercise Info -->
          <div class="flex-1 min-w-0">
            <!-- Header with name and assignment status -->
            <div class="flex items-center gap-2 mb-2">
              <h3 class="text-sm font-semibold text-white truncate">
                {{ exercise.exerciseTemplate!.name || 'Unnamed Exercise' }}
              </h3>

              <!-- Assignment Status Badge -->
              <span
                v-if="exercise.exerciseDayId"
                class="px-2 py-0.5 bg-green-600/20 text-green-300 text-[10px] rounded-full flex-shrink-0"
              >
                In Plan
              </span>
              <span
                v-else
                class="px-2 py-0.5 bg-gray-600/20 text-gray-400 text-[10px] rounded-full flex-shrink-0"
              >
                Standalone
              </span>
            </div>

            <!-- Training Plan Info (if assigned) -->
            <div v-if="exercise.exerciseDayId" class="mb-2">
              <p class="text-[11px] text-gray-400 flex items-center gap-1">
                <span class="text-blue-300 font-medium">{{
                  exercise.name || 'training_plan_PH'
                }}</span>
                <svg
                  class="w-2.5 h-2.5 text-gray-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="3"
                    d="M9 5l7 7-7 7"
                  ></path>
                </svg>
                <span class="text-gray-300">{{
                  exercise.exerciseDayIdName || 'exercise_day_PH'
                }}</span>
              </p>
            </div>
            <div v-else class="mb-2">
              <p class="text-[11px] text-gray-500 italic">Standalone exercise</p>
            </div>

            <!-- Progress Stats -->
            <div class="flex items-center gap-4 text-xs text-gray-400">
              <div class="flex items-center gap-1">
                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  ></path>
                </svg>
                <span>{{ exercise.progressTracks?.length || 0 }} sets</span>
              </div>

              <div v-if="exercise.progressTracks?.length" class="flex items-center gap-1">
                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  ></path>
                </svg>
                <span>Last {{ exercise.latestUpdate() }}:</span>
              </div>
            </div>
          </div>

          <!-- Action Arrow -->
          <div class="flex-shrink-0 self-center">
            <svg
              class="w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 5l7 7-7 7"
              ></path>
            </svg>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <EmptyState
      v-if="filteredExercises.length === 0 && !isLoading"
      :icon="LightBulb"
      :title="
        typeFilter === LibraryEnum.All
          ? 'No exercises found'
          : typeFilter === LibraryEnum.Assigned
            ? 'No exercises assigned to training plans'
            : 'No standalone exercises'
      "
      :description="
        typeFilter === LibraryEnum.All
          ? 'Create your first exercise to get started'
          : typeFilter === LibraryEnum.Assigned
            ? 'Add exercises to your training plans'
            : 'Create exercises outside of training plans'
      "
    />
  </div>

  <div class="fixed bottom-20 right-4">
    <button
      :class="[
        'w-12 h-12 rounded-full shadow-lg flex items-center justify-center transition-all duration-200 hover:shadow-xl',
        managingExercise
          ? 'bg-purple-500 hover:bg-purple-500'
          : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700',
      ]"
      @click="$router.push({ name: 'ExerciseCreate', query: { from: 'library' } })"
    >
      <PlusIcon class="w-6 h-6 text-white" />
    </button>
  </div>
</template>

<script setup lang="ts">
import type { Exercise } from '@/models/ExerciseModel'
import { ExerciseService } from '@/services/ExerciseService'
import { LibraryEnum } from '@/components/ui/domain/library/LibraryEnum'
import ExerciseImage from '@/components/ui/domain/exercise/ExerciseImage.vue'
import LightBulb from '@/components/icons/LightBulb.vue'
import EmptyState from '@/components/ui/feedback/EmptyState.vue'
import type { Muscle } from '@/models/MuscleModel.ts'
import { useModalStore } from '@/stores/modalStore'
import { handleAsync } from '@/utils/handleAsync'
import type { Equipment } from '@/models/EquipmentModel'
import type { BodyPart } from '@/models/BodyPartModel'

const exerciseService = new ExerciseService()
const modalStore = useModalStore()
const managingExercise: Partial<Exercise> | null = inject('managingExercise', null)
onMounted(async () => {
  await handleAsync(
    async () => {
      exercises.value = await exerciseService.getAll()
    },
    {
      isLoading,
      errorMessage: 'Failed to load exercises',
    },
  )
})
const emit = defineEmits<{
  'exercise-selected': [exercise: Exercise]
}>()

const props = defineProps<{
  searchQuery?: string
  typeFilter?: string
  equipmentFilters?: Equipment[]
  bodyPartFilters?: BodyPart[]
  targetMuscleFilters?: Muscle[]
  secondaryMuscleFilters?: Muscle[]
}>()

// Filter state
const exercises = ref<Exercise[]>([])
const editingExercise = ref<Exercise | null>(null)
const isLoading = ref(false)
// Filtered exercises based on search and filter
const filteredExercises = computed(() => {
  let filtered = exercises.value

  // Apply assignment filter
  if (props.typeFilter === 'assigned') {
    filtered = filtered.filter((ex) => ex.exerciseDayId)
  } else if (props.typeFilter === 'unassigned') {
    filtered = filtered.filter((ex) => !ex.exerciseDayId)
  }

  // Apply search query
  if (props.searchQuery) {
    const query = props.searchQuery.toLowerCase()
    filtered = filtered.filter(
      (exercise) =>
        exercise.exerciseTemplate!.name.toLowerCase().includes(query) ||
        exercise.exerciseTemplate!.targetMuscles?.some((mg) =>
          mg.name.toLowerCase().includes(query),
        ),
    )
  }

  if (props.equipmentFilters && props.equipmentFilters.length > 0) {
    filtered = filtered.filter((exercise) =>
      exercise.exerciseTemplate!.equipments?.some((equipment) =>
        props.equipmentFilters?.some((filter) =>
          equipment.name.toLowerCase().includes(filter.name.toLowerCase()),
        ),
      ),
    )
  }

  if (props.bodyPartFilters && props.bodyPartFilters.length > 0) {
    filtered = filtered.filter((exercise) =>
      exercise.exerciseTemplate!.bodyParts?.some((bodyPart) =>
        props.bodyPartFilters?.some((filter) =>
          bodyPart.name.toLowerCase().includes(filter.name.toLowerCase()),
        ),
      ),
    )
  }

  if (props.targetMuscleFilters && props.targetMuscleFilters.length > 0) {
    filtered = filtered.filter((exercise) =>
      exercise.exerciseTemplate!.targetMuscles?.some((targetMuscle) =>
        props.targetMuscleFilters?.some((filter) =>
          targetMuscle.name.toLowerCase().includes(filter.name.toLowerCase()),
        ),
      ),
    )
  }

  if (props.secondaryMuscleFilters && props.secondaryMuscleFilters.length > 0) {
    filtered = filtered.filter((exercise) =>
      exercise.exerciseTemplate!.secondaryMuscles?.some((secondaryMuscle) =>
        props.secondaryMuscleFilters?.some((filter) =>
          secondaryMuscle.name.toLowerCase().includes(filter.name.toLowerCase()),
        ),
      ),
    )
  }

  return filtered
})

function pushExercise(exercise: Exercise) {
  const index = exercises.value.findIndex((e) => e.id === exercise.id)
  if (index !== -1) {
    exercises.value[index] = exercise
    console.log('Exercise updated:', exercise)
  } else {
    exercises.value.push(exercise)
    console.log('Exercise pushed:', exercise)
  }
}

function selectExercise(exercise: Exercise) {
  editingExercise.value = exercise
  modalStore.open('create-edit-exercise')
}

function handleCreateNewExercise() {
  editingExercise.value = null
  modalStore.open('create-edit-exercise')
}
</script>
