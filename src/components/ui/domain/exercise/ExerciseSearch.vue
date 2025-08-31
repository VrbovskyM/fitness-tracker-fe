<template>
  <div class="relative w-full" ref="dropdownRef">
    <AppInput
      v-model="searchString"
      @click="showSearchMenu = true"
      class="w-full bg-gray-800/60 text-white text-sm px-4 py-2 pl-10 rounded-md border border-gray-700/30 focus:outline-none focus:border-blue-400 transition-all"
      :placeholder="
        selectedExercise
          ? `Selected: ${getExerciseTemplateData(selectedExercise)?.name}`
          : 'Search for exercise...'
      "
    />
    <SearchIcon
      className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500"
    />

    <!-- ExerciseTemplate Dropdown -->
    <div
      v-if="showSearchMenu"
      class="absolute top-full left-0 right-0 mt-1 bg-gray-800 rounded-md border border-gray-700/50 shadow-xl h-115 overflow-y-auto z-50 w-80"
    >
      <!-- ExerciseTemplate Type Toggle -->
      <div class="flex flex-col xs:flex-row border-b border-gray-700/30">
        <div class="flex bg-gray-700/50 rounded-t-lg">
          <!-- ExerciseTemplate Library -->
          <button
            class="flex-1 px-3 py-1.5 text-sm font-medium transition-colors rounded-tl-lg"
            :class="
              searchType === 'exerciseLibrary'
                ? getSecondaryButtonColors('blue')
                : getSecondaryButtonColors('gray')
            "
            @click="showExerciseTemplates"
          >
            ExerciseTemplate Library
          </button>
          <!-- My Workouts -->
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
            <button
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
            </button>
          </div>
        </div>
      </div>

      <!-- Create Own Exercise Option -->
      <button
        @click="modalStore.open('create-exerciseTemplate')"
        :class="[
          'flex items-center gap-3 p-3 cursor-pointer transition-colors border-b border-gray-700/30 w-full',
        ]"
      >
        <div
          class="w-10 h-10 rounded-md flex items-center justify-center flex-shrink-0"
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
        <div v-if="searchType === 'myWorkouts' && exercises.length === 0" class="p-4 text-center">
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
          class="flex items-center gap-3 p-2 hover:bg-gray-700/50 rounded-md cursor-pointer transition-colors"
          :class="{ 'bg-blue-900/30': isItemSelected(displayItem) }"
        >
          <!-- Exercise Image -->
          <ExerciseImage :image-url="displayItem.gifUrl" :name="displayItem.name" size="medium" />

          <div class="flex-1 min-w-0">
            <h4 class="font-medium text-white text-sm truncate">{{ displayItem.name }}</h4>
            <!-- Show exercise note for My Workouts or instructions for ExerciseTemplate Library -->
            <p v-if="displayItem.instructions" class="text-xs text-gray-500 mb-1 line-clamp-1">
              {{ displayItem.instructions }}
            </p>

            <!-- Muscle Group Tags -->
            <!-- <div v-if="displayItem.muscles?.length" class="flex flex-wrap gap-1">
              <span
                v-for="muscle in displayItem.muscles.slice(0, 3)"
                :key="muscle.id"
                class="px-2 py-0.5 bg-blue-900/30 text-blue-300 rounded-full text-xs"
              >
                {{ muscle.name }}
              </span>
              <span
                v-if="displayItem.muscles.length > 3"
                class="px-2 py-0.5 bg-gray-700 text-gray-300 rounded-full text-xs"
              >
                +{{ displayItem.muscles.length - 3 }}
              </span>
            </div> -->
          </div>

          <CheckIcon
            v-if="isItemSelected(displayItem)"
            class="w-4 h-4 text-blue-400 flex-shrink-0"
          />
        </div>
      </div>
    </div>
  </div>

  <CreateExerciseTemplateForm @push-exercise-template="pushExerciseTemplate" />
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel.ts'
import type { Exercise } from '@/models/ExerciseModel.ts'
import { ExerciseTemplateService } from '@/services/ExerciseTemplateService'
import { MuscleService } from '@/services/MuscleService.ts'
import AppInput from '@/components/ui/base/AppInput.vue'
import { useTheme } from '@/composables/useTheme'
import { onClickOutside } from '@vueuse/core'
import { useModalStore } from '@/stores/modalStore'
import type { Muscle } from '@/models/MuscleModel.ts'
import { SearchIcon, PlusIcon, CheckIcon } from '@/components/icons/index.ts'
import ExerciseImage from '@/components/ui/domain/exercise/ExerciseImage.vue'
import CreateExerciseTemplateForm from '@/components/forms/exercise/CreateExerciseTemplateForm.vue'
import { ExerciseService } from '@/services/ExerciseService'

const props = defineProps<{
  editingExercise?: number | string
}>()
const emits = defineEmits<{
  'selected-exercise': [ExerciseTemplate | Exercise]
}>()
interface DisplayItem {
  id: number
  name: string
  gifUrl?: string
  targetMuscles?: string[]
  secondaryMuscles?: string[]
  equipments?: string[]
  bodyParts?: string[]
  instructions?: string
  originalItem: ExerciseTemplate | Exercise
  exerciseTemplateData: ExerciseTemplate
}

const modalStore = useModalStore()
const exerciseTemplateService = new ExerciseTemplateService()
const exerciseService = new ExerciseService()
const muscleGroupService = new MuscleService()
const { getSecondaryButtonColors } = useTheme()

// Search things
const showSearchMenu = ref(false)
const searchString = ref('')
const searchType = ref<'exerciseLibrary' | 'myWorkouts'>('exerciseLibrary')
const selectedMuscleGroups = ref<number[]>([])
const exercises = ref<Exercise[]>([])
const exerciseTemplates = ref<ExerciseTemplate[]>([])
const availableMuscles = ref<Muscle[]>([])
const selectedExercise = ref<ExerciseTemplate | Exercise | null>(null)
const dropdownRef = ref<HTMLElement>()
onClickOutside(dropdownRef, () => {
  showSearchMenu.value = false
})

onMounted(async () => {
  exerciseTemplates.value = await exerciseTemplateService.getAll()
  exercises.value = await exerciseService.getAll()
  availableMuscles.value = await muscleGroupService.getAll()
})

const filteredSystemExercises = computed(() => {
  let searchedExercises: (ExerciseTemplate | Exercise)[] =
    searchType.value === 'exerciseLibrary' ? exerciseTemplates.value : exercises.value

  // Apply search filter
  if (searchString.value) {
    searchedExercises = searchedExercises.filter((item) => {
      const exerciseTemplateData = getExerciseTemplateData(item)
      return exerciseTemplateData?.name.toLowerCase().includes(searchString.value.toLowerCase())
    })
  }

  /* // Apply muscle group filter
  if (selectedMuscleGroups.value.length > 0) {
    searchedExercises = searchedExercises.filter((item) => {
      const exerciseTemplateData = getExerciseTemplateData(item)
      return exerciseTemplateData?.muscles?.some((muscle) =>
        selectedMuscleGroups.value.includes(muscle.id),
      )
    })
  } */

  // Convert to display items with unified interface
  return searchedExercises.map(getDisplayItem).filter((item) => item !== null)
})

const getDisplayItem = (item: ExerciseTemplate | Exercise): DisplayItem | null => {
  const exerciseTemplateData = getExerciseTemplateData(item)
  if (!exerciseTemplateData) return null

  // Get the appropriate instructions based on the search type
  let instructions = exerciseTemplateData.instructions
  if (!('exerciseTemplate' in item)) {
    // For my workouts, show the workout exercise note instead of template instructions
    const exercise = item as Exercise
    instructions = exercise.note || exerciseTemplateData.instructions
  }

  return {
    id: item.id,
    name: exerciseTemplateData.name,
    gifUrl: exerciseTemplateData.gifUrl,
    targetMuscles: exerciseTemplateData.targetMuscles,
    secondaryMuscles: exerciseTemplateData.secondaryMuscles,
    equipments: exerciseTemplateData.equipments,
    bodyParts: exerciseTemplateData.bodyParts,
    instructions: instructions,
    originalItem: item,
    exerciseTemplateData: exerciseTemplateData,
  }
}

const getExerciseTemplateData = (item: ExerciseTemplate | Exercise): ExerciseTemplate | null => {
  if (!item) return null
  if ('exerciseTemplate' in item) {
    return (item as Exercise).exerciseTemplate || null
  } else {
    return item as ExerciseTemplate
  }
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

const isItemSelected = (displayItem: DisplayItem) => {
  // Only check ExerciseTemplate Library for highlighting
  if ('exerciseTemplate' in displayItem.originalItem) {
    return
  }
  // For my workouts, compare the exercise template IDs
  const exercise = displayItem.originalItem as ExerciseTemplate
  const selExercise = getExerciseTemplateData(selectedExercise.value as Exercise)
  return exercise?.id === selExercise?.id
}

function pushExerciseTemplate(customTemplate: ExerciseTemplate) {
  exerciseTemplates.value.push(customTemplate)
  emits('selected-exercise', customTemplate)
}

function selectExercise(exercise: ExerciseTemplate | Exercise) {
  emits('selected-exercise', exercise)
  showSearchMenu.value = false
  selectedExercise.value = exercise
}
watch(
  () => props.editingExerciseId,
  async (newVal) => {
    if (newVal) {
      const exercise = await exerciseService.get(newVal)
      selectedExercise.value = exercise ?? null
    }
  },
  { immediate: true },
)
</script>
