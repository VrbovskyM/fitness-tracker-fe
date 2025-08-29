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
              :key="muscle.id"
              class="px-1.5 py-0.5 text-[10px] rounded-full border bg-blue-500/20 text-blue-300 border-blue-500/30"
            >
              {{ muscle.name }}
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
              {{ muscle.name }}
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

const exerciseTemplates = ref<ExerciseTemplate[]>([])
const exerciseTemplatesService = new ExerciseTemplateService()
onMounted(async () => {
  exerciseTemplates.value = await exerciseTemplatesService.getAll()
})

const props = defineProps<{
  searchQuery?: string
  typeFilter?: string
  equipmentFilters?: Equipment[]
  bodyPartFilters?: BodyPart[]
  targetMuscleFilters?: Muscle[]
  secondaryMuscleFilters?: Muscle[]
}>()
const modalStore = useModalStore()

function pushExerciseTemplate(exerciseTemplate: ExerciseTemplate) {
  exerciseTemplates.value.push(exerciseTemplate)
}


const filteredExerciseTemplates = computed(() => {
  console.log('Filtering exercise templates', props.targetMuscleFilters, props.secondaryMuscleFilters)
  let filtered = exerciseTemplates.value

  const searchQuery = props.searchQuery || ''

  const typeFilter = props.typeFilter || 'all'

  // Filter by search query
  if (searchQuery) {
    filtered = filtered.filter(
      (exerciseTemplate) =>
        exerciseTemplate.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (Array.isArray(exerciseTemplate.targetMuscles) &&
          exerciseTemplate.targetMuscles.some((muscle) =>
            muscle.name.toLowerCase().includes(searchQuery.toLowerCase()),
          )),
    )
  }

  if (typeFilter !== 'all') {
    if (typeFilter === 'system') {
      filtered = filtered.filter((exerciseTemplate) => !exerciseTemplate.isCustom)
    } else if (typeFilter === 'mine') {
      filtered = filtered.filter((exerciseTemplate) => exerciseTemplate.isCustom)
    }
  }
  
  if (props.equipmentFilters && props.equipmentFilters.length > 0) {
    console.log('Filtering by equipment')
    filtered = filtered.filter((exerciseTemplate) =>
      exerciseTemplate.equipments?.some((equipment) =>
        props.equipmentFilters?.some((filter) =>
          equipment.name.toLowerCase().includes(filter.name.toLowerCase()),
        ),
      ),
    )
  }

  if (props.bodyPartFilters && props.bodyPartFilters.length > 0) {
    console.log('Filtering by body parts')
    filtered = filtered.filter((exerciseTemplate) =>
      exerciseTemplate.bodyParts?.some((bodyPart) =>
        props.bodyPartFilters?.some((filter) =>
          bodyPart.name.toLowerCase().includes(filter.name.toLowerCase()),
        ),
      ),
    )
  }

  if (props.targetMuscleFilters && props.targetMuscleFilters.length > 0) {
    console.log('Filtering by target muscles')
    filtered = filtered.filter((exerciseTemplate) =>
      exerciseTemplate.targetMuscles?.some((targetMuscle) =>
        props.targetMuscleFilters?.some((filter) =>
          targetMuscle.name.toLowerCase().includes(filter.name.toLowerCase()),
        ),
      ),
    )
  }

  if (props.secondaryMuscleFilters && props.secondaryMuscleFilters.length > 0) {
    console.log('Filtering by secondary muscles')
    filtered = filtered.filter((exerciseTemplate) =>
      exerciseTemplate.secondaryMuscles?.some((secondaryMuscle) =>
        props.secondaryMuscleFilters?.some((filter) =>
          secondaryMuscle.name.toLowerCase().includes(filter.name.toLowerCase()),
        ),
      ),
    )
  }
  return filtered
})
</script>
