<template>
  <div class="space-y-4">
    <!-- Exercises List -->
    <template v-if="isLoading">
      <ExerciseLibrarySkeleton />
    </template>
    <div class="space-y-3">
      <div
        v-for="exercise in filteredExercises"
        :key="exercise.id"
        class="bg-gradient-to-br from-gray-800/60 to-gray-800/30 backdrop-blur-sm rounded-md border border-gray-700/30 hover:border-gray-600/50 hover:shadow-md transition-all duration-200 cursor-pointer items-center all"
        @click="
          !managingExercise
            ? router.push({
                name: 'ExerciseEdit',
                params: { id: exercise.id },
                query: { from: 'library' },
              })
            : emit('exercise-selected', exercise)
        "
      >
        <div class="flex items-center gap-3 p-2">
          <!-- Exercise Image -->
          <ExerciseImage
            :gifUrl="exercise.exerciseTemplate?.gifUrl"
            :name="exercise.exerciseTemplate?.name ?? 'idk'"
          />

          <!-- Exercise Info -->
          <div class="flex-1 min-w-0">
            <!-- Header with name and assignment status -->
            <div class="flex items-center gap-2 mb-2">
              <h3 class="text-sm font-semibold text-white truncate">
                {{
                  exercise.exerciseTemplate?.name.replace(/\b\w/g, (c) => c.toUpperCase()) ||
                  'Unnamed Exercise'
                }}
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
                  exercise.trainingPlan?.name || 'unassigned'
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
                <span class="text-gray-300">{{ exercise.exerciseDay?.name || 'unassigned' }}</span>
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
          <button
            @click.stop="togglePopup(exercise, $event)"
            class="w-8 h-10 flex items-center justify-center text-gray-400 hover:text-gray-200 hover:bg-gray-700/50 rounded-md transition-all duration-200"
          >
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path
                d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Exercise Actions Popup -->
    <ExercisesActions
      popup-id="exercise-actions"
      :trigger-element="popupTrigger"
      @edit="handleEditExercise"
      @delete="modalStore.open('delete-exercise')"
    />

    <ExerciseDelete :exercise="selectedExercise" @pop-exercise="handlePopExercise" />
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

  <Pagination :pagination="pagination" @go-to-page="goToPage" @change-page-size="changePageSize" />

  <div class="z-30 fixed bottom-20 right-6">
    <button
      :class="[
        'w-12 h-12 rounded-full shadow-lg flex items-center justify-center transition-all duration-200 hover:shadow-xl',
        managingExercise
          ? 'bg-purple-500 hover:bg-purple-500'
          : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700',
      ]"
      @click="router.push({ name: 'ExerciseCreate', query: { from: 'library' } })"
    >
      <PlusIcon class="w-6 h-6 text-white" />
    </button>
  </div>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { ref, computed, watch, onMounted, inject } from 'vue'
import { useRouter } from 'vue-router'
import type { Exercise } from '@/models/ExerciseModel.ts'
import { ExerciseService } from '@/services/ExerciseService.ts'
import { LibraryEnum } from '@/components/domain/library/LibraryEnum.ts'
import ExerciseImage from '@/components/domain/exercise/ExerciseImage.vue'
import LightBulb from '@/components/icons/LightBulb.vue'
import EmptyState from '../../ui/feedback/EmptyState.vue'
import type { Muscle } from '@/models/MuscleModel.ts'
import type { Equipment } from '@/models/EquipmentModel.ts'
import type { BodyPart } from '@/models/BodyPartModel.ts'
import type { PaginationInfo, TypeFilter } from '@/types'
import { handleAsync } from '@/utils/handleAsync.ts'
import ExercisesActions from '@/components/domain/library/ExercisesActions.vue'
import { usePopupStore } from '@/stores/popupStore.ts'
import { useModalStore } from '@/stores/modalStore'
import Pagination from '@/components/ui/interaction/Pagination.vue'
import PlusIcon from '@/components/icons/PlusIcon.vue'
import ExerciseDelete from '@/components/domain/exercise/ExerciseDelete.vue'

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  activeTab: 'templates' | 'workouts'
  searchQuery?: string
  typeFilter?: TypeFilter
  equipmentFilters?: Equipment[]
  bodyPartFilters?: BodyPart[]
  targetMuscleFilters?: Muscle[]
  secondaryMuscleFilters?: Muscle[]
}

// ======================
// PROPS
// ======================
const props = defineProps<Props>()

// ======================
// EMITS
// ======================
const emit = defineEmits<{
  'exercise-selected': [exercise: Exercise]
}>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const exerciseService = new ExerciseService()
const popupStore = usePopupStore()
const modalStore = useModalStore()
const router = useRouter()

// ======================
// PROVIDE / INJECT
// ======================
const managingExercise = inject<Partial<Exercise> | null>('managingExercise', null)

// ======================
// REACTIVE STATE
// ======================
const selectedExercise = ref<Exercise | null>(null)
const popupTrigger = ref<HTMLElement | null>(null)
const filteredExercises = ref<Exercise[]>([])
const isLoading = ref<boolean>(true)
const currentPage = ref<number>(1)
const pagination = ref<PaginationInfo>({
  page: 1,
  pageSize: 20,
  total: 0,
  totalPages: 0,
  hasNext: false,
  hasPrev: false,
})

// ======================
// COMPUTED
// ======================
const filters = computed(() => ({
  searchQuery: props.searchQuery,
  typeFilter: props.typeFilter,
  equipmentFilters: props.equipmentFilters,
  bodyPartFilters: props.bodyPartFilters,
  targetMuscleFilters: props.targetMuscleFilters,
  secondaryMuscleFilters: props.secondaryMuscleFilters,
}))

// Filtered exercises based on search and filter

const loadExercises = async (page: number = 1): Promise<void> => {
  if (props.activeTab !== 'workouts') return

  await handleAsync(
    async () => {
      const result = await exerciseService.getPaginated(filters.value, {
        page,
        pageSize: pagination.value.pageSize,
      })

      filteredExercises.value = result.data
      pagination.value = result.pagination
      currentPage.value = page
    },
    {
      isLoading,
      onError: () => {
        filteredExercises.value = []
        pagination.value = {
          page: 1,
          pageSize: pagination.value.pageSize,
          total: 0,
          totalPages: 0,
          hasNext: false,
          hasPrev: false,
        }
      },
      errorMessage: 'Failed to load exercises',
    },
  )
}

// Navigation functions
const goToPage = (page: number): void => {
  if (page >= 1 && page <= pagination.value.totalPages && page !== currentPage.value) {
    loadExercises(page)
  }
}

const resetToFirstPage = (): void => {
  loadExercises(1)
}

const changePageSize = (pageSize: number): void => {
  pagination.value.pageSize = pageSize
  resetToFirstPage()
}

// Watch for filter changes
watch(
  () => filters.value,
  () => {
    resetToFirstPage()
  },
  { deep: true },
)
watch(
  () => props.activeTab,
  (newTab) => {
    if (newTab === 'workouts') {
      resetToFirstPage()
    }
  },
)
// Add togglePopup method to handle popup menu toggling
function togglePopup(exercise: Exercise, event: Event) {
  selectedExercise.value = exercise
  popupTrigger.value = event.currentTarget as HTMLElement
  popupStore.toggle('exercise-actions')
}

// Exercise action handlers
function handleEditExercise() {
  if (selectedExercise.value) {
    router.push({
      name: 'ExerciseEdit',
      params: { id: selectedExercise.value.id },
      query: { from: 'library' },
    })
  }
}

function handlePopExercise(exerciseId: number) {
  filteredExercises.value = filteredExercises.value.filter((exercise) => exercise.id !== exerciseId)
}
// Initial load
onMounted(() => {
  loadExercises(1)
})
</script>
