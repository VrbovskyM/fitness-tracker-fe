<template>
  <Modal
    :modal-id="'create-edit-workout-exercise'"
    :fullScreen="true"
    :title="props.exercise ? 'Edit Exercise' : 'Create Exercise'"
    :subtitle="props.exercise ? `Editing: ${props.exercise?.exercise?.name ?? 'No name'}` : ''"
    modal-class="w-screen h-screen max-w-none max-h-none m-0 rounded-none"
  >
    <div class="h-screen flex flex-col bg-gray-900">
      <!-- Header -->
      <div
        class="flex flex-row xs:flex-row px-5 flex gap-3 items-center py-5 border-b border-gray-700/50 relative"
      >
        <div class="relative w-full" ref="dropdownRef">
          <input
            v-model="searchString"
            @click="showSearchMenu = true"
            class="w-full bg-gray-700 text-white rounded-lg px-4 py-2 pl-12 border border-gray-600 focus:border-blue-500 focus:outline-none"
            :placeholder="
              props.exercise
                ? `Current: ${props.exercise?.exercise?.name}`
                : 'Search for exercise...'
            "
          />
          <SearchIcon
            class="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
          />

          <!-- Exercise Dropdown -->
          <div
            v-if="showSearchMenu"
            class="absolute top-full left-0 right-0 mt-1 bg-gray-800 rounded-lg border border-gray-700/50 shadow-xl h-115 overflow-y-auto z-50 w-80"
          >
            <!-- Exercise Type Toggle -->
            <div class="flex flex-col xs:flex-row border-b border-gray-700/30">
              <div class="flex bg-gray-700/50 rounded-t-lg">
                <button
                  class="flex-1 px-3 py-1.5 text-sm font-medium transition-colors rounded-tl-lg"
                  :class="
                    searchType === 'exerciseLibrary'
                      ? getSecondaryButtonColors('blue')
                      : getSecondaryButtonColors('gray')
                  "
                  @click="showExerciseTemplates"
                >
                  Exercise Library
                </button>
                <button
                  class="flex-1 px-3 py-1.5 text-sm font-medium transition-colors rounded-tr-lg"
                  :class="
                    searchType === 'myWorkouts'
                      ? getSecondaryButtonColors('blue')
                      : getSecondaryButtonColors('gray')
                  "
                  @click="showMyWorkouts"
                >
                  My Workouts
                </button>
              </div>
            </div>

            <!-- Muscle Group Filters -->
            <div class="p-3 border-b border-gray-700/30">
              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <label class="text-xs font-medium text-gray-300">
                    Filter by Muscle Group
                    <span
                      v-if="selectedMuscleGroups.length > 0"
                      class="ml-1 px-1.5 py-0.5 bg-blue-600 text-white rounded-full text-xs"
                    >
                      {{ selectedMuscleGroups.length }}
                    </span>
                  </label>
                  <button
                    @click="clearMuscleGroupFilters"
                    class="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                    :class="{ 'opacity-50 cursor-not-allowed': selectedMuscleGroups.length === 0 }"
                    :disabled="selectedMuscleGroups.length === 0"
                  >
                    Clear
                  </button>
                </div>
                <div class="flex flex-wrap gap-1">
                  <!--  <button
                    v-for="muscle in availableMuscles"
                    :key="muscle.id"
                    @click="toggleMuscleGroup(muscle.id)"
                    class="px-2 py-1 rounded-full text-xs font-medium transition-colors"
                    :class="
                      isMuscleGroupSelected(muscle.id)
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    "
                  >
                    {{ muscle.name }}
                  </button> -->
                </div>
              </div>
            </div>

            <!-- Create Own Exercise Option -->
            <button
              @click="modalStore.open('create-exercise')"
              :class="[
                'flex items-center gap-3 p-3 cursor-pointer transition-colors border-b border-gray-700/30 w-full',
              ]"
            >
              <div
                class="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                :class="getSecondaryButtonColors('purple')"
              >
                <PlusIcon class="w-5 h-5" />
              </div>
              <div class="flex-1 text-left">
                <h4 class="font-medium text-white">Create Own Exercise Template</h4>
                <p class="text-sm text-gray-400">Add a custom exercise template</p>
              </div>
            </button>

            <!-- Exercise List -->
            <div class="space-y-1 p-1">
              <!-- Empty state for My Workouts when none exist -->
              <div
                v-if="searchType === 'myWorkouts' && userExercises.length === 0"
                class="p-4 text-center"
              >
                <div class="text-2xl mb-2 opacity-50">💪</div>
                <p class="text-gray-400 text-sm">No custom exercises yet</p>
                <p class="text-gray-500 text-xs mt-1">Create your first custom exercise below</p>
              </div>

              <!-- Exercise items -->
              <div
                v-for="displayItem in filteredSystemExercises"
                :key="displayItem.id"
                :id="`form-exercise-item${displayItem.id}`"
                @click="selectExercise(displayItem.originalItem)"
                class="flex items-center gap-3 p-2 hover:bg-gray-700/50 rounded-lg cursor-pointer transition-colors"
                :class="{ 'bg-blue-900/30': isItemSelected(displayItem) }"
              >
                <!-- Exercise Image -->
                <ExerciseImage
                  :image-url="displayItem.imageUrl"
                  :name="displayItem.name"
                  size="medium"
                />

                <div class="flex-1 min-w-0">
                  <h4 class="font-medium text-white text-sm truncate">{{ displayItem.name }}</h4>
                  <p class="text-xs text-gray-400 mb-1">
                    {{ searchType === 'exerciseLibrary' ? 'Exercise Library' : 'My Workouts' }}
                  </p>

                  <!-- Show exercise note for My Workouts or description for Exercise Library -->
                  <p v-if="displayItem.description" class="text-xs text-gray-500 mb-1 line-clamp-2">
                    {{ displayItem.description }}
                  </p>

                  <!-- Muscle Group Tags -->
                  <div v-if="displayItem.muscleGroups?.length" class="flex flex-wrap gap-1">
                    <span
                      v-for="muscle in displayItem.muscleGroups.slice(0, 3)"
                      :key="muscle.id"
                      class="px-2 py-0.5 bg-blue-900/30 text-blue-300 rounded-full text-xs"
                    >
                      {{ muscle.name }}
                    </span>
                    <span
                      v-if="displayItem.muscleGroups.length > 3"
                      class="px-2 py-0.5 bg-gray-700 text-gray-300 rounded-full text-xs"
                    >
                      +{{ displayItem.muscleGroups.length - 3 }}
                    </span>
                  </div>
                </div>

                <CheckIcon
                  v-if="isItemSelected(displayItem)"
                  class="w-4 h-4 text-blue-400 flex-shrink-0"
                />
              </div>
            </div>
          </div>
        </div>
        <AppButton
          variant="primary"
          color="blue"
          :icon="CheckIcon"
          icon-position="left"
          @click="handleSave"
          class="flex gap-2 w-32 xs:w-auto"
        >
          Save
        </AppButton>
      </div>

      <!-- Exercise content -->
      <div class="px-5 mt-6 overflow-y-auto flex-1 space-y-6">
        <div class="space-y-6">
          <div class="bg-gray-800/40 rounded-lg border border-gray-700/50 p-4">
            <div class="flex gap-4 mb-4">
              <!-- Exercise Image -->
              <ExerciseImage
                :image-url="currentExercise?.exercise?.imageUrl"
                :name="currentExercise?.exercise?.name || 'Placeholder Exercise'"
                size="large"
              />

              <div class="flex-1 relative">
                <div
                  class="absolute inset-0 bg-gradient-to-r from-purple-900/20 to-transparent rounded-lg"
                ></div>

                <div class="relative px-3 py-2">
                  <!-- Exercise Name -->
                  <h3 class="text-lg font-semibold text-white mb-1">
                    {{ currentExercise?.exercise?.name }}
                  </h3>
                  <p class="text-gray-400 text-sm">System Exercise</p>
                </div>
              </div>
            </div>

            <!-- Exercise Note -->
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Exercise Notes</label>
              <textarea
                v-model="currentExercise.note"
                class="w-full bg-gray-700 text-white rounded-lg px-3 py-2 border border-gray-600 focus:border-blue-500 focus:outline-none resize-none"
                rows="2"
                placeholder="Add notes about this exercise (form cues, modifications, etc.)"
              ></textarea>
            </div>
          </div>

          <!-- Progress Tracks Section -->
          <div>
            <!-- Progress Tracks List -->
            <div v-if="currentExercise?.progressTracks?.length" class="space-y-6 mb-6">
              <div v-for="(track, index) in currentExercise.progressTracks" :key="track.id">
                <div class="bg-gray-800/40 rounded p-1.5 mb-1 border border-gray-700/50 relative">
                  <div class="flex justify-between gap-3 mb-3 align-center items-center">
                    <!-- Set name -->
                    <input
                      v-model="track.name"
                      class="w-64 bg-gray-700 text-white text-sm font-medium px-3 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                      placeholder="Set name (e.g., Working Set, Warm-up)"
                    />

                    <button
                      id="form-delete-set-button"
                      @click="removeTrack(index)"
                      class="p-1.5 hover:bg-red-900/50 text-red-400 hover:text-red-300 rounded-lg transition-colors"
                    >
                      <TrashIcon class="w-5 h-5" />
                    </button>
                  </div>

                  <!-- Weight and Reps Row -->
                  <div class="w-48 flex gap-3 items-center mb-3">
                    <div class="flex items-center gap-2">
                      <input
                        id="form-weight-input"
                        type="number"
                        v-model="track.progressData![0].weight"
                        class="w-28 bg-gray-700 text-white text-sm px-2 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none text-center"
                        placeholder="0"
                      />
                      <span class="text-gray-400 text-sm">kg</span>
                    </div>

                    <span class="text-gray-400 text-sm">×</span>

                    <div class="flex items-center gap-2">
                      <input
                        id="form-reps-input"
                        type="number"
                        v-model="track.progressData![0].reps"
                        class="w-22 bg-gray-700 text-white text-sm px-2 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none text-center"
                        placeholder="0"
                      />
                      <span class="text-gray-400 text-sm">reps</span>
                    </div>
                  </div>

                  <!-- Notes -->
                  <div>
                    <input
                      id="form-progress-note-input"
                      type="text"
                      v-model="track.progressData![0].note"
                      class="w-full bg-gray-700 text-white text-sm px-3 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                      placeholder="Add note (RPE, form notes, etc.)"
                    />
                  </div>
                </div>
              </div>
            </div>

            <!-- Add Set Button - Always at bottom -->
            <button
              @click="addNewTrack"
              :class="[
                'w-full px-4 py-3 rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2',
                getSecondaryButtonColors('purple'),
              ]"
            >
              <PlusIcon class="w-4 h-4" />
              Add Set
            </button>

            <!-- Empty State -->
            <div
              v-if="currentExercise?.progressTracks?.length === 0"
              class="text-center py-12 mb-4"
            >
              <div class="text-4xl mb-3 opacity-50">🏋️</div>
              <h3 class="text-lg font-semibold text-gray-400 mb-2">No sets yet</h3>
              <p class="text-gray-500 text-sm">Add your first set to get started</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Create Exercise Modal -->
      <CreateExerciseForm />
    </div>
  </Modal>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { onClickOutside } from '@vueuse/core'
import type { WorkoutExercise } from '@/models/WorkoutExerciseModel'
import type { ProgressTrack } from '@/models/ProgressTrackModel'
import type { Exercise } from '@/models/ExerciseModel'
import SaveButton from '@/components/ui/SaveButton.vue'
import ExerciseImage from '@/components/exercise/ExerciseImage.vue'
import CreateExerciseForm from '@/components/forms/CreateExerciseForm.vue'
import Modal from '@/components/ui/Modal.vue'
import { SearchIcon, PlusIcon, TrashIcon, CheckIcon, CloseIcon } from '@/components/icons'
import { useTheme } from '@/composables/useTheme'
import { useModalStore } from '@/stores/modalStore'
import { mockData, muscleGroups } from '@/mocks'
import { WorkoutExerciseService } from '@/services/WorkoutExerciseService'
import { DexieWorkoutExerciseRepository } from '@/repositories/dexie/DexieWorkoutExerciseRepository'
import AppButton from '../ui/AppButton.vue'
import { useDaySelection } from '@/composables/useDaySelection'
import FlashMessage from '../ui/FlashMessage.vue'
import { useFlashStore } from '@/stores/flashStore'
import { ExerciseService } from '@/services/ExerciseService'
import { DexieExerciseRepository } from '@/repositories/dexie/DexieExerciseRepository'
import { MuscleGroupService } from '@/services/MuscleGroupService'
const exerciseService = new ExerciseService()
const muscleGroupService = new MuscleGroupService()
interface Props {
  exercise?: WorkoutExercise | null
}
const props = defineProps<Props>()
interface Emits {
  'add-exercise': [workoutExercise: WorkoutExercise]
}
const emit = defineEmits<Emits>()
const { getSecondaryButtonColors, getPrimaryButtonColors } = useTheme()
const modalStore = useModalStore()
const flashStore = useFlashStore()
const { activeDayId } = useDaySelection()
// State
const currentExercise = ref<Partial<WorkoutExercise>>(
  props.exercise || {
    note: '',
    order: 0,
    exercise: undefined,
    progressTracks: [],
  },
)

// Search
const showSearchMenu = ref(false)
const searchString = ref('')
const searchType = ref<'exerciseLibrary' | 'myWorkouts'>('exerciseLibrary')
const selectedMuscleGroups = ref<number[]>([])
const userExercises = ref<WorkoutExercise[]>([])

// VueUse onClickOutside - like Alpine.js @click.outside
const dropdownRef = ref<HTMLElement>()
onClickOutside(dropdownRef, () => {
  showSearchMenu.value = false
})

// Mock system exercises (replace with API call)
const exerciseTemplates = ref<Exercise[]>([])
const availableMuscles = muscleGroupService.getAll()
onMounted(async () => {
  exerciseTemplates.value = await exerciseService.getAll()
  const fd = 5
})

// Helper functions to extract exercise data from different types
const getExerciseData = (item: Exercise | WorkoutExercise): Exercise | null => {
  if (searchType.value === 'exerciseLibrary') {
    return item as Exercise
  } else {
    return (item as WorkoutExercise).exercise || null
  }
}

const getDisplayItem = (item: Exercise | WorkoutExercise) => {
  const exerciseData = getExerciseData(item)
  if (!exerciseData) return null

  // Get the appropriate description based on the search type
  let description = exerciseData.description
  if (searchType.value === 'myWorkouts') {
    // For my workouts, show the workout exercise note instead of template description
    const workoutExercise = item as WorkoutExercise
    description = workoutExercise.note || exerciseData.description
  }

  return {
    id: item.id,
    name: exerciseData.name,
    imageUrl: exerciseData.imageUrl,
    muscleGroups: exerciseData.muscleGroups,
    description: description,
    originalItem: item,
    exerciseData: exerciseData,
  }
}

const filteredSystemExercises = computed(() => {
  let exercises: (Exercise | WorkoutExercise)[] =
    searchType.value === 'exerciseLibrary' ? exerciseTemplates.value : userExercises.value

  // Apply search filter
  if (searchString.value) {
    exercises = exercises.filter((item) => {
      const exerciseData = getExerciseData(item)
      return exerciseData?.name.toLowerCase().includes(searchString.value.toLowerCase())
    })
  }

  // Apply muscle group filter
  if (selectedMuscleGroups.value.length > 0) {
    exercises = exercises.filter((item) => {
      const exerciseData = getExerciseData(item)
      return exerciseData?.muscleGroups?.some((muscle) =>
        selectedMuscleGroups.value.includes(muscle.id),
      )
    })
  }

  // Convert to display items with unified interface
  return exercises.map(getDisplayItem).filter((item) => item !== null)
})

const handleSave = async (): Promise<void> => {

  try {
    if (!currentExercise.value?.exercise) {
      flashStore.error('Please select an exercise first.')
      return
    }

    const workoutExerciseService = new WorkoutExerciseService()
    let savedExercise: WorkoutExercise

    if (!props.exercise) {
      const currentExerciseCount = activeDayId.value
        ? await workoutExerciseService.getCountByExerciseDayId(activeDayId.value)
        : 0
      let newExercise = {
        exerciseId: currentExercise.value.exercise.id,
        exercise: currentExercise.value.exercise,
        exerciseDayId: activeDayId.value ?? undefined,
        order: currentExerciseCount + 1,
        color: undefined,
        note: currentExercise.value.note || '',
        progressTracks: currentExercise.value.progressTracks || [],
      }

      savedExercise = await workoutExerciseService.create(newExercise)
    } else {
      await workoutExerciseService.update(currentExercise.value)
      savedExercise = currentExercise.value as WorkoutExercise
    }

    emit('add-exercise', savedExercise)
    modalStore.close('create-edit-workout-exercise')
  } catch (error) {
    flashStore.error('Failed to save exercise. Please try again.' + error)
  }
}

const addNewTrack = () => {
  if (!currentExercise.value.progressTracks) {
    currentExercise.value.progressTracks = []
  }

  const order = currentExercise.value.progressTracks?.length + 1
  const newTrack = {
    id: -1,
    workoutExerciseId: currentExercise.value.id || 0,
    name: `Set ${order}`,
    order: order,
    progressData: [
      {
        id: -1,
        progressTrackId: -1,
        weight: 0,
        reps: 0,
        note: '',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ],
  }
  currentExercise.value.progressTracks.push(newTrack)
}

const removeTrack = (index: number) => {
  currentExercise.value.progressTracks?.splice(index, 1)
}

const selectExercise = (exercise: Exercise | WorkoutExercise) => {
  if (searchType.value === 'exerciseLibrary') {
    const exerciseTemplate = exercise as Exercise
    currentExercise.value.exercise = exerciseTemplate
    currentExercise.value.exerciseId = exerciseTemplate.id
  } else {
    const workoutExercise = exercise as WorkoutExercise
    currentExercise.value.exercise = workoutExercise.exercise
    currentExercise.value.progressTracks = workoutExercise.progressTracks
    currentExercise.value.note = workoutExercise.note || ''
  }

  showSearchMenu.value = false
}

const showExerciseTemplates = () => {
  searchType.value = 'exerciseLibrary'
  clearMuscleGroupFilters()
}

const showMyWorkouts = () => {
  searchType.value = 'myWorkouts'
  clearMuscleGroupFilters()
}

const toggleMuscleGroup = (muscleId: number) => {
  const index = selectedMuscleGroups.value.indexOf(muscleId)
  if (index > -1) {
    selectedMuscleGroups.value.splice(index, 1)
  } else {
    selectedMuscleGroups.value.push(muscleId)
  }
}

const clearMuscleGroupFilters = () => {
  selectedMuscleGroups.value = []
}

const isMuscleGroupSelected = (muscleId: number) => {
  return selectedMuscleGroups.value.includes(muscleId)
}

// Helper to check if an item is currently selected
const isItemSelected = (displayItem: any) => {
  if (searchType.value === 'exerciseLibrary') {
    // For exercise library, compare exercise IDs directly
    return displayItem.originalItem.id === currentExercise.value?.id
  } else {
    // For my workouts, compare the exercise template IDs
    const workoutExercise = displayItem.originalItem as WorkoutExercise
    return workoutExercise.exercise?.id === currentExercise.value?.id
  }
}

const createOwnExercise = () => {
  modalStore.open('create-exercise')
  showSearchMenu.value = false
}
</script>
