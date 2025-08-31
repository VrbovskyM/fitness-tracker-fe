<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<template>
  <div class="space-y-2">
    <div
      v-for="exerciseTemplate in filteredExerciseTemplates"
      :key="exerciseTemplate.id"
      class="bg-gradient-to-br from-gray-800/60 to-gray-800/30 backdrop-blur-sm rounded-md p-2 border border-gray-700/30 shadow-sm hover:shadow-md transition-all duration-200 hover:border-gray-600/50 cursor-pointer"
      @click="!managingExercise ? $router.push(`/exercise-template/${exerciseTemplate.id}`) : emit('exercise-selected', exerciseTemplate)"
    >
      <div class="flex items-center gap-3">
        <!-- Template Icon -->
        <ExerciseImage
          :gifUrl="exerciseTemplate.gifUrl"
          :name="exerciseTemplate.name"
          alt="Exercise Image"
          class="w-12 h-12 rounded-lg"
        />

        <!-- Template Info -->
        <div class="flex-1 min-w-0">
          <h3 class="font-medium text-white text-sm mb-1">{{ exerciseTemplate.name.replace(/\b\w/g, (c) => c.toUpperCase()) }}</h3>

          <!-- Target Muscles as Pills -->
          <div class="flex flex-wrap gap-1 mb-1">
            <span
              v-for="muscle in exerciseTemplate.targetMuscles?.slice(0, 3) || []"
              :key="`muscle${Date.now()}${muscle}`"
              :class="[
                'px-1.5 py-0.5 text-[10px] rounded-full border',
                managingExercise
                  ? 'bg-purple-400/20 text-purple-400 border-purple-400/30'
                  : 'bg-blue-500/20 text-blue-300 border-blue-500/30',
              ]"
            >
              {{ muscle }}
            </span>
            <span
              v-if="exerciseTemplate.targetMuscles && exerciseTemplate.targetMuscles.length > 3"
              class="px-1.5 py-0.5 text-[10px] rounded-full bg-gray-700/50 text-gray-300 border border-gray-600/50"
            >
              +{{ exerciseTemplate.targetMuscles ? exerciseTemplate.targetMuscles.length - 3 : 0 }}
            </span>
            <span
              v-for="muscle in exerciseTemplate.secondaryMuscles?.slice(0, 3) || []"
              :key="`muscle${Date.now()}${muscle}`"
              class="px-1.5 py-0.5 text-[10px] rounded-full border bg-gray-500/20 text-gray-300 border-gray-500/30"
            >
              {{ muscle }}
            </span>
            <span
              v-if="
                exerciseTemplate.secondaryMuscles && exerciseTemplate.secondaryMuscles.length > 3
              "
              class="px-1.5 py-0.5 text-[10px] rounded-full bg-gray-700/50 text-gray-300 border border-gray-600/50"
            >
              +{{
                exerciseTemplate.secondaryMuscles ? exerciseTemplate.secondaryMuscles.length - 3 : 0
              }}
            </span>
          </div>
        </div>

        <!-- Action Button -->
        <button class="p-2 hover:bg-gray-700/50 rounded-md transition-all">
          <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 5l7 7-7 7"
            ></path>
          </svg>
        </button>
      </div>
    </div>
    <Pagination
      :pagination="pagination"
      @go-to-page="goToPage"
      @change-page-size="changePageSize"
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
      @click="modalStore.open('create-exerciseTemplate')"
    >
      <PlusIcon class="w-6 h-6 text-white" />
    </button>
  </div>

  <!-- Empty State -->
  <EmptyState
    v-if="filteredExerciseTemplates.length === 0"
    :icon="LightBulb"
    title="No exercise templates found"
    description="Try adjusting your filters"
  />
  <CreateExerciseTemplateForm @push-exercise-template="pushExerciseTemplate" />
</template>

<script setup lang="ts">
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel'
import { ExerciseTemplateService } from '@/services/ExerciseTemplateService'
import LightBulb from '@/components/icons/LightBulb.vue'
import type { Muscle } from '@/models/MuscleModel.ts'
import { useModalStore } from '@/stores/modalStore'
import type { Equipment } from '@/models/EquipmentModel'
import type { BodyPart } from '@/models/BodyPartModel'
import type { PaginationInfo, TypeFilter } from '@/types'
import type { Exercise } from '@/models/ExerciseModel'

const exerciseTemplatesService = new ExerciseTemplateService()
const modalStore = useModalStore()
const filteredExerciseTemplates = ref<ExerciseTemplate[]>([])
const managingExercise: Partial<Exercise> | null = inject('managingExercise', null)
const loading = ref<boolean>(false)
const currentPage = ref<number>(1)
const pagination = ref<PaginationInfo>({
  page: 1,
  pageSize: 10,
  total: 0,
  totalPages: 0,
  hasNext: false,
  hasPrev: false,
})
const emit = defineEmits<{
  'exercise-selected': [exercise: ExerciseTemplate]
}>()
interface Props {
  activeTab: 'templates' | 'workouts'
  searchQuery?: string
  typeFilter?: TypeFilter
  equipmentFilters?: Equipment[]
  bodyPartFilters?: BodyPart[]
  targetMuscleFilters?: Muscle[]
  secondaryMuscleFilters?: Muscle[]
}
const props = withDefaults(defineProps<Props>(), {
  searchQuery: '',
  typeFilter: 'all',
  equipmentFilters: () => [],
  bodyPartFilters: () => [],
  targetMuscleFilters: () => [],
  secondaryMuscleFilters: () => [],
})

const filters = computed(() => ({
  searchQuery: props.searchQuery,
  typeFilter: props.typeFilter,
  equipmentFilters: props.equipmentFilters,
  bodyPartFilters: props.bodyPartFilters,
  targetMuscleFilters: props.targetMuscleFilters,
  secondaryMuscleFilters: props.secondaryMuscleFilters,
}))

const loadExercises = async (page: number = 1): Promise<void> => {
  if(props.activeTab !== 'templates') return
  loading.value = true
  try {
    const result = await exerciseTemplatesService.getPaginated(filters.value, {
      page,
      pageSize: pagination.value.pageSize,
    })

    filteredExerciseTemplates.value = result.data
    pagination.value = result.pagination
    currentPage.value = page
  } catch (error) {
    filteredExerciseTemplates.value = []
    pagination.value = {
      page: 1,
      pageSize: pagination.value.pageSize,
      total: 0,
      totalPages: 0,
      hasNext: false,
      hasPrev: false,
    }
  } finally {
    loading.value = false
  }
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
    if (newTab === 'templates') {
      resetToFirstPage()
    }
  },
)
// Initial load
onMounted(() => {
  loadExercises(1)
})

function pushExerciseTemplate(exerciseTemplate: ExerciseTemplate) {
  filteredExerciseTemplates.value.push(exerciseTemplate)
}
</script>
