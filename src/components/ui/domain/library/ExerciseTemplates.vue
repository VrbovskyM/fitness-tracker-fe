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
          :imageUrl="exerciseTemplate.imageUrl"
          :name="exerciseTemplate.name"
          alt="Exercise Image"
          class="w-12 h-12 rounded-lg"
        />

        <!-- Template Info -->
        <div class="flex-1 min-w-0">
          <h3 class="font-medium text-white text-sm mb-1">{{ exerciseTemplate.name }}</h3>
          <p v-if="exerciseTemplate.description" class="text-xs text-gray-500 mb-2 line-clamp-1">
            {{ exerciseTemplate.description }}
          </p>
          <!-- Muscle Groups as Pills -->
          <div class="flex flex-wrap gap-1">
            <span
              v-for="muscle in exerciseTemplate.muscleGroups?.slice(0, 3) || []"
              :key="muscle.id"
              class="px-1.5 py-0.5 text-[10px] rounded-full border"
              :class="
                exerciseTemplate.isCustom
                  ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                  : 'bg-blue-500/20 text-blue-300 border-blue-500/30'
              "
            >
              {{ muscle.name }}
            </span>
            <span
              v-if="exerciseTemplate.muscleGroups && exerciseTemplate.muscleGroups.length > 3"
              class="px-1.5 py-0.5 text-[10px] rounded-full bg-gray-700/50 text-gray-300 border border-gray-600/50"
            >
              +{{ exerciseTemplate.muscleGroups ? exerciseTemplate.muscleGroups.length - 3 : 0 }}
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
import type { MuscleGroup } from '@/models/MuscleGroupModel'
import { useModalStore } from '@/stores/modalStore'

const exerciseTemplatesService = new ExerciseTemplateService()
onMounted(async () => {
  exerciseTemplates.value = await exerciseTemplatesService.getAll()
})

const props = defineProps<{
  searchQuery?: string
  typeFilter?: string
  muscleGroupFilters?: MuscleGroup[]
}>()
const modalStore = useModalStore()
function pushExerciseTemplate(exerciseTemplate: ExerciseTemplate) {
  exerciseTemplates.value.push(exerciseTemplate)
}
const exerciseTemplates = ref<ExerciseTemplate[]>([])

const filteredExerciseTemplates = computed(() => {
  let filtered = exerciseTemplates.value

  const searchQuery = props.searchQuery || ''

  const typeFilter = props.typeFilter || 'all'

  const muscleGroupFilters = props.muscleGroupFilters || []

  // Filter by search query
  if (searchQuery) {
    filtered = filtered.filter(
      (exerciseTemplate) =>
        exerciseTemplate.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (Array.isArray(exerciseTemplate.muscleGroups) &&
          exerciseTemplate.muscleGroups.some((muscle) =>
            muscle.name.toLowerCase().includes(searchQuery.toLowerCase()),
          )),
    )
  }

  if (typeFilter !== 'all') {
    console.log('Type filter changed:', typeFilter)
    if (typeFilter === 'system') {
      console.log('Filtering for system templates')
      filtered = filtered.filter((exerciseTemplate) => !exerciseTemplate.isCustom)
    } else if (typeFilter === 'mine') {
      console.log('Filtering for user templates')
      filtered = filtered.filter((exerciseTemplate) => exerciseTemplate.isCustom)
    }
  }
  // Filter by muscle groups
  if (muscleGroupFilters.length > 0) {
    filtered = filtered.filter(
      (exerciseTemplate) =>
        Array.isArray(exerciseTemplate.muscleGroups) &&
        exerciseTemplate.muscleGroups.some((muscle) =>
          muscleGroupFilters.some((filter) =>
            muscle.name.toLowerCase().includes(filter.name.toLowerCase()),
          ),
        ),
    )
  }
  return filtered
})
</script>
