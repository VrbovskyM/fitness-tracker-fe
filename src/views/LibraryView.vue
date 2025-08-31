<template>
  <div
    class="max-w-md w-full mx-auto bg-gray-900 text-white"
    :class="managingExercise ? 'p-4' : ''"
  >
    <!-- Search Bar -->
    <div class="mb-4">
      <div class="relative">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search exercises..."
          class="w-full bg-gray-800/60 text-white text-sm px-4 py-2 pl-10 rounded-md border border-gray-700/30 focus:outline-none focus:border-blue-400 transition-all"
        />
        <SearchIcon
          className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500"
        />
      </div>
    </div>

    <!-- Library Tabs -->
    <LibraryTabs :active-tab="activeTab" @tab-change="handleTabChange" />

    <!-- Template Filters (only shown when Templates tab is active) -->
    <TypeFilters
      :selected-type="selectedType"
      :types="activeTab === 'templates' ? Object.values(TemplateType) : Object.values(ExerciseType)"
      @type-filter-change="handleTypeFilter"
      @equipment-change="
        ((selectedEquipment = $event),
        console.log('Selected equipment:', selectedEquipment, $event))
      "
      @body-part-change="
        ((selectedBodyParts = $event),
        console.log('Selected body parts:', selectedBodyParts, $event))
      "
      @target-muscle-change="
        ((selectedTargetMuscles = $event),
        console.log('Selected target muscles:', selectedTargetMuscles, $event))
      "
      @secondary-muscle-change="
        ((selectedSecondaryMuscles = $event),
        console.log('Selected secondary muscles:', selectedSecondaryMuscles, $event))
      "
    />

    <!-- Content Area -->
    <div class="pb-20">
      <!-- Templates List -->
      <div v-show="activeTab === 'templates'">
        <ExerciseTemplates
          :activeTab="activeTab"
          :search-query="searchQuery"
          :type-filter="selectedType"
          :equipment-filters="selectedEquipment"
          :body-part-filters="selectedBodyParts"
          :target-muscle-filters="selectedTargetMuscles"
          :secondary-muscle-filters="selectedSecondaryMuscles"
          @exercise-selected="emit('exercise-selected', $event as ExerciseTemplate)"
        />
      </div>
      <div v-show="activeTab === 'workouts'">
        <Exercises
          :activeTab="activeTab"
          :search-query="searchQuery"
          :type-filter="selectedType"
          :equipment-filters="selectedEquipment"
          :body-part-filters="selectedBodyParts"
          :target-muscle-filters="selectedTargetMuscles"
          :secondary-muscle-filters="selectedSecondaryMuscles"
          @exercise-selected="emit('exercise-selected', $event as Exercise)"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import LibraryTabs from '@/components/ui/domain/library/LibraryTabs.vue'
import Exercises from '@/components/ui/domain/library/Exercises.vue'
import type { Muscle } from '@/models/MuscleModel.ts'
import { TemplateType, ExerciseType } from '@/components/ui/domain/library/LibraryEnum.ts'
import type { Equipment } from '@/models/EquipmentModel'
import type { BodyPart } from '@/models/BodyPartModel'
import type { TypeFilter } from '@/types'
import type { Exercise } from '@/models/ExerciseModel'
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel'

const managingExercise: Partial<Exercise> | null = inject('managingExercise', null)
const emit = defineEmits<{
  'exercise-selected': [exercise: Exercise | ExerciseTemplate]
}>()
const activeTab = ref<'templates' | 'workouts'>('templates')
const searchQuery = ref('')
const selectedType = ref<TypeFilter>('all')
const selectedEquipment = ref<Equipment[]>([])
const selectedBodyParts = ref<BodyPart[]>([])
const selectedTargetMuscles = ref<Muscle[]>([])
const selectedSecondaryMuscles = ref<Muscle[]>([])

function handleTabChange(tab: string) {
  if (tab === 'templates' || tab === 'workouts') {
    activeTab.value = tab
    // Reset search when switching tabs
    searchQuery.value = ''
    selectedType.value = 'all'
  }
}

function handleTypeFilter(type: TypeFilter) {
  selectedType.value = type
}
</script>
