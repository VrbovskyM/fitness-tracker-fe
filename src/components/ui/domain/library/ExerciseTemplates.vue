<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<template>
  <div class="space-y-2">
    <div
      v-for="exerciseTemplate in filteredExerciseTemplates"
      :key="exerciseTemplate.id"
      class="bg-gradient-to-br from-gray-800/60 to-gray-800/30 backdrop-blur-sm rounded-lg p-2 border border-gray-700/30 shadow-sm hover:shadow-md transition-all duration-200 hover:border-gray-600/50 cursor-pointer"
      @click="$router.push(`/exercise-template/${exerciseTemplate.id}`)"
    >
      <div class="flex items-center gap-3">
        <!-- Template Icon -->
        <ExerciseImage
          :imageUrl="exerciseTemplate.gifUrl"
          :name="exerciseTemplate.name"
          alt="Exercise Image"
          class="w-12 h-12 rounded-lg"
        />

        <!-- Template Info -->
        <div class="flex-1 min-w-0">
          <h3 class="font-medium text-white text-sm mb-1">{{ exerciseTemplate.name }}</h3>

          <!-- Target Muscles as Pills -->
          <div class="flex flex-wrap gap-1 mb-1">
            <span
              v-for="muscle in exerciseTemplate.targetMuscles?.slice(0, 3) || []"
              :key="`muscle${Date.now()}${muscle}`"
              class="px-1.5 py-0.5 text-[10px] rounded-full border bg-blue-500/20 text-blue-300 border-blue-500/30"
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
              :key="muscle.id"
              class="px-1.5 py-0.5 text-[10px] rounded-full border bg-gray-500/20 text-gray-300 border-gray-500/30"
            >
              {{ muscle }}
            </span>
            <span
              v-if="exerciseTemplate.secondaryMuscles && exerciseTemplate.secondaryMuscles.length > 3"
              class="px-1.5 py-0.5 text-[10px] rounded-full bg-gray-700/50 text-gray-300 border border-gray-600/50"
            >
              +{{ exerciseTemplate.secondaryMuscles ? exerciseTemplate.secondaryMuscles.length - 3 : 0 }}
            </span>
          </div>
        </div>

        <!-- Action Button -->
        <button class="p-2 hover:bg-gray-700/50 rounded-lg transition-all">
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
<!-- Compact Pagination -->
  <div 
    class="rounded-lg shadow-sm transition-all duration-300"
    v-if="pagination.totalPages > 1"
  >
    <!-- Mobile-first responsive layout -->
    <div class="p-3 space-y-3">
      <!-- Top row - Page info and page size -->
      <div class="flex items-center justify-between text-sm">
        <div class="flex items-center gap-1.5">
          <div class="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
          <span class="font-medium text-white">
            {{ pagination.page }} / {{ pagination.totalPages }}
          </span>
          <span class="text-gray-400 text-xs">
            ({{ pagination.total }} total)
          </span>
        </div>

        <!-- Page size selector -->
        <div class="flex items-center gap-2">
          <span class="text-xs text-gray-400 hidden sm:inline">Show:</span>
          <div class="relative">
            <select
              v-model="pagination.pageSize"
              @change="changePageSize"
              class="appearance-none bg-gray-900/50 text-white text-xs font-medium pl-2 pr-6 py-1 rounded border border-gray-600/50 focus:border-blue-400 focus:outline-none transition-all cursor-pointer"
            >
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
            <div class="absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg class="w-2.5 h-2.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom row - Navigation -->
      <div class="flex items-center justify-between gap-2">
        <!-- Previous button -->
        <button
          @click="goToPage(pagination.page - 1)"
          :disabled="!pagination.hasPrev"
          class="flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all duration-200 font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed flex-1 justify-center sm:flex-initial sm:justify-start"
          :class="!pagination.hasPrev 
            ? 'bg-gray-700/50 text-gray-400 border border-gray-600/30' 
            : 'bg-gradient-to-r from-blue-500/20 to-blue-600/20 hover:from-blue-500/30 hover:to-blue-600/30 text-blue-300 border border-blue-500/30 hover:border-blue-400/50 hover:shadow-md'"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
          </svg>
          <span class="hidden sm:inline">Previous</span>
        </button>

        <!-- Page numbers - centered -->
        <div class="flex items-center gap-1">
          <template v-for="pageNum in compactVisiblePages" :key="pageNum">
            <button
              v-if="pageNum !== '...'"
              @click="goToPage(pageNum as number)"
              class="w-8 h-8 rounded-lg transition-all duration-200 font-medium text-xs flex items-center justify-center"
              :class="pageNum === pagination.page 
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md border border-blue-400/50' 
                : 'bg-gray-700/30 text-gray-300 hover:bg-gray-600/40 hover:text-white border border-gray-600/30 hover:border-gray-500/50'"
            >
              {{ pageNum }}
            </button>
            <span v-else class="px-1 text-gray-500 text-xs">…</span>
          </template>
        </div>

        <!-- Next button -->
        <button
          @click="goToPage(pagination.page + 1)"
          :disabled="!pagination.hasNext"
          class="flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all duration-200 font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed flex-1 justify-center sm:flex-initial sm:justify-end"
          :class="!pagination.hasNext 
            ? 'bg-gray-700/50 text-gray-400 border border-gray-600/30' 
            : 'bg-gradient-to-r from-blue-500/20 to-blue-600/20 hover:from-blue-500/30 hover:to-blue-600/30 text-blue-300 border border-blue-500/30 hover:border-blue-400/50 hover:shadow-md'"
        >
          <span class="hidden sm:inline">Next</span>
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
          </svg>
        </button>
      </div>

      <!-- Progress bar -->
      <div class="h-1 bg-gray-700/50 rounded-full overflow-hidden">
        <div
          class="h-full bg-gradient-to-r from-blue-400 to-blue-500 transition-all duration-500 ease-out"
          :style="{ width: `${(pagination.page / pagination.totalPages) * 100}%` }"
        ></div>
      </div>
    </div>
  </div>
  </div>
  <div class="fixed bottom-20 right-4">
    <button
      class="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 rounded-full shadow-lg flex items-center justify-center transition-all duration-200 hover:shadow-xl"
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
import type { PaginationInfo } from '@/types'

const exerciseTemplatesService = new ExerciseTemplateService()
const modalStore = useModalStore()
const filteredExerciseTemplates = ref<ExerciseTemplate[]>([])

// Reactive state
const exerciseTemplates = ref<ExerciseTemplate[]>([])
const loading = ref<boolean>(false)
const currentPage = ref<number>(1)
const pagination = ref<PaginationInfo>({
  page: 1,
  pageSize: 10,
  total: 0,
  totalPages: 0,
  hasNext: false,
  hasPrev: false
})

interface Props {
  searchQuery?: string
  typeFilter?: 'all' | 'system' | 'custom' | 'mine'
  equipmentFilters?: Equipment[]
  bodyPartFilters?: BodyPart[]
  targetMuscleFilters?: Muscle[]
  secondaryMuscleFilters?: Muscle[]
}
const compactVisiblePages = computed(() => {
  const current = pagination.value.page
  const total = pagination.value.totalPages
  const pages: (number | string)[] = []

  if (total <= 5) {
    // Show all pages if total is small
    for (let i = 1; i <= total; i++) {
      pages.push(i)
    }
  } else {
    // Show current page and immediate neighbors
    if (current <= 3) {
      // Near beginning
      pages.push(1, 2, 3, '...', total)
    } else if (current >= total - 2) {
      // Near end
      pages.push(1, '...', total - 2, total - 1, total)
    } else {
      // In middle
      pages.push(1, '...', current - 1, current, current + 1, '...', total)
    }
  }

  return pages
})
const props = withDefaults(defineProps<Props>(), {
  searchQuery: '',
  typeFilter: 'all',
  equipmentFilters: () => [],
  bodyPartFilters: () => [],
  targetMuscleFilters: () => [],
  secondaryMuscleFilters: () => []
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
  loading.value = true
  try {
    const result = await exerciseTemplatesService.getPaginated(
      filters.value,
      { page, pageSize: pagination.value.pageSize }
    )
    
    filteredExerciseTemplates.value = result.data
    pagination.value = result.pagination
    currentPage.value = page
  } catch (error) {
    console.error('Error loading exercises:', error)
    filteredExerciseTemplates.value = []
    pagination.value = {
      page: 1,
      pageSize: pagination.value.pageSize,
      total: 0,
      totalPages: 0,
      hasNext: false,
      hasPrev: false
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

const changePageSize = (): void => {
  resetToFirstPage()
}

// Watch for filter changes
watch(
  () => filters.value,
  () => {
    resetToFirstPage()
  },
  { deep: true }
)

// Initial load
onMounted(() => {
  loadExercises(1)
})

function pushExerciseTemplate(exerciseTemplate: ExerciseTemplate) {
  exerciseTemplates.value.push(exerciseTemplate)
}
</script>
