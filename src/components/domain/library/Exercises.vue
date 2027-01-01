<template>
  <div class="space-y-4">
    <!-- Exercises List -->
    <template v-if="isLoading">
      <ExerciseLibrarySkeleton />
    </template>
    <div class="space-y-3">
      <div
        v-for="exercise in results?.data"
        :key="exercise.id"
        class="gradient-surface-br backdrop-blur-sm rounded-md border border-muted hover:border-subtle hover:shadow-md transition-all duration-200 cursor-pointer items-center all"
        @click="
          isExercisePicker
            ? emit('exercise-selected', exercise)
            : router.push({
                name: 'ExerciseEdit',
                params: { id: exercise.id },
                query: { from: 'library' },
              })
        "
      >
        <div class="flex items-center gap-3 p-2">
          <!-- Exercise Image -->
          <ExerciseImage
            :image-src="exercise.exerciseTemplate?.imageSrc"
            :name="exercise.exerciseTemplate?.name ?? 'idk'"
          />

          <!-- Exercise Info -->
          <div class="flex-1 min-w-0">
            <!-- Header with name and assignment status -->
            <div class="flex items-center gap-2 mb-2">
              <h3 class="text-sm font-semibold text-primary truncate">
                {{
                  exercise.exerciseTemplate?.name.replace(/\b\w/g, (c) => c.toUpperCase()) ||
                  'Unnamed Exercise'
                }}
              </h3>

              <!-- Assignment Status Badge -->
              <span
                v-if="exercise.exerciseDayId"
                class="px-2 py-0.5 bg-success-subtle text-success text-[10px] rounded-full flex-shrink-0"
              >
                In Plan
              </span>
              <span
                v-else
                class="px-2 py-0.5 bg-muted text-muted text-[10px] rounded-full flex-shrink-0"
              >
                Standalone
              </span>
            </div>

            <!-- Training Plan Info (if assigned) -->
            <div v-if="exercise.exerciseDayId" class="mb-2">
              <p class="text-[11px] text-muted flex items-center gap-1">
                <span class="text-accent-stats font-medium">{{
                  exercise.trainingPlan?.name || 'unassigned'
                }}</span>
                <svg
                  class="w-2.5 h-2.5 text-subtle"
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
                <span class="text-secondary">{{ exercise.exerciseDay?.name || 'unassigned' }}</span>
              </p>
            </div>
            <div v-else class="mb-2">
              <p class="text-[11px] text-subtle italic">Standalone exercise</p>
            </div>

            <!-- Progress Stats -->
            <div class="flex items-center gap-4 text-xs text-muted">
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
            class="w-8 h-10 flex items-center justify-center text-muted hover:text-secondary hover:bg-hover rounded-md transition-all duration-200"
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
      v-if="visible"
      popup-id="exercise-actions"
      :trigger-element="popupTrigger"
      @edit="handleEditExercise"
      @delete="modalStore.open('delete-exercise')"
    />

    <ExerciseDelete v-if="visible" :exercise="selectedExercise" @pop-exercise="handlePopExercise" />
    <!-- Empty State -->
    <EmptyState
      v-if="!results?.data.length && !isLoading"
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

  <Pagination
    v-if="results"
    :pagination="results.pagination"
    @go-to-page="goToPage"
    @change-page-size="changePageSize"
  />

  <div class="z-30 fixed bottom-20 right-6">
    <AppButton
      variant="primary"
      :intent="isExercisePicker ? 'secondary' : 'default'"
      class="w-12 h-12 rounded-full shadow-lg hover:shadow-xl !p-0 flex items-center justify-center"
      @click="router.push({ name: 'ExerciseCreate', query: { from: 'library' } })"
    >
      <PlusIcon class="w-6 h-6" />
    </AppButton>
  </div>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import type { Exercise } from '@/models/ExerciseModel.ts'
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel'
import { ExerciseService } from '@/services/ExerciseService.ts'
import { LibraryEnum } from '@/components/domain/library/LibraryEnum.ts'
import ExerciseImage from '@/components/domain/exercise/ExerciseImage.vue'
import LightBulb from '@/components/icons/LightBulb.vue'
import EmptyState from '@/components/ui/feedback/EmptyState.vue'
import type { Muscle } from '@/models/MuscleModel.ts'
import type { Equipment } from '@/models/EquipmentModel.ts'
import type { BodyPart } from '@/models/BodyPartModel.ts'
import type { IExercisePage, TypeFilter } from '@/types'
import { handleAsync } from '@/utils/handleAsync.ts'
import ExercisesActions from '@/components/domain/library/ExercisesActions.vue'
import { usePopupStore } from '@/stores/popupStore.ts'
import { useModalStore } from '@/stores/modalStore'
import Pagination from '@/components/ui/interaction/Pagination.vue'
import PlusIcon from '@/components/icons/PlusIcon.vue'
import ExerciseDelete from '@/components/domain/exercise/ExerciseDelete.vue'
import AppButton from '@/components/ui/base/AppButton.vue'

// ======================
// TYPES & INTERFACES
// ======================
interface IProps {
  visible: boolean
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
const props = defineProps<IProps>()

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
const isExercisePicker = inject('isExercisePicker', false)

// ======================
// REACTIVE STATE
// ======================
const selectedExercise = ref<Exercise | null>(null)
const popupTrigger = ref<HTMLElement | null>(null)
const isLoading = ref<boolean>(true)
const results = shallowRef<IExercisePage>()
const pageSize = ref(20)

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

// ======================
// METHODS
// ======================
async function loadExercises(page = 1): Promise<void> {
  if (props.activeTab !== 'workouts') return

  results.value = await handleAsync(
    () => exerciseService.getPaginated(filters.value, { page, pageSize: pageSize.value }),
    { isLoading, errorMessage: 'Failed to load exercises' },
  )
}

async function refreshPage(change: number | ExerciseTemplate): Promise<void> {
  const current = results.value
  if (!current) return
  const updated = await handleAsync(
    () => exerciseService.refreshPage(current, filters.value, change),
    { errorMessage: 'Failed to refresh exercise' },
  )
  if (updated && results.value?.exercises === current.exercises) results.value = updated
}

defineExpose({ refreshPage })

const goToPage = (page: number): void => {
  const pagination = results.value?.pagination
  if (pagination && page >= 1 && page <= pagination.totalPages && page !== pagination.page) {
    loadExercises(page)
  }
}

function changePageSize(size: number): void {
  pageSize.value = size
  loadExercises()
}

function togglePopup(exercise: Exercise, event: Event): void {
  selectedExercise.value = exercise
  popupTrigger.value = event.currentTarget as HTMLElement
  popupStore.toggle('exercise-actions')
}

// Exercise action handlers
function handleEditExercise(): void {
  if (selectedExercise.value) {
    router.push({
      name: 'ExerciseEdit',
      params: { id: selectedExercise.value.id },
      query: { from: 'library' },
    })
  }
}

function handlePopExercise(exerciseId: number): void {
  if (!results.value) return
  const keep = (exercise: Exercise): boolean => exercise.id !== exerciseId
  results.value = {
    ...results.value,
    exercises: results.value.exercises.filter(keep),
    data: results.value.data.filter(keep),
  }
}

// ======================
// WATCHERS
// ======================
watch([filters, () => props.activeTab], () => loadExercises(), { deep: true, immediate: true })
</script>
