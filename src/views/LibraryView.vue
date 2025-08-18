<template>
  <div class="max-w-md mx-auto bg-gray-900 min-h-screen text-white">

    <!-- Search Bar -->
    <div class="mb-4">
      <div class="relative">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search exercises..."
          class="w-full bg-gray-800/60 text-white text-sm px-4 py-3 pl-10 rounded-lg border border-gray-700/30 focus:outline-none focus:border-blue-400 transition-all"
        />
        <svg
          class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          ></path>
        </svg>
      </div>
    </div>

    <!-- Library Tabs -->
    <LibraryTabs :active-tab="activeTab" @tab-change="handleTabChange" />

    <!-- Template Filters (only shown when Templates tab is active) -->
    <TemplateFilters
      :selected-type="selectedType"
      :types="activeTab === 'templates' ? Object.values(TemplateType) : Object.values(ExerciseType)"
      @type-filter-change="handleTypeFilter"
      @muscle-group-change="selectedMuscleGroups = $event"
    />

    <!-- Content Area -->
    <div class="pb-24">
      <!-- Templates List -->
      <ExerciseTemplates
        v-if="activeTab === 'templates'"
        :search-query="searchQuery"
        :type-filter="selectedType"
        :muscle-group-filters="selectedMuscleGroups"
        @template-selected="handleTemplateSelected"
      />

      <!-- Exercises/Workouts List -->
      <Exercises
        v-if="activeTab === 'workouts'"
        :search-query="searchQuery"
        :type-filter="selectedType"
        :muscle-group-filters="selectedMuscleGroups"
      />
    </div>

    <!-- Floating Action Button -->
    <div class="fixed bottom-20 right-4">
      <button
        class="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 rounded-full shadow-lg flex items-center justify-center transition-all duration-200 hover:shadow-xl"
        @click="handleCreateNew"
      >
        <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 4v16m8-8H4"
          ></path>
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import LibraryTabs from '@/components/ui/domain/library/LibraryTabs.vue'
import TemplateFilters from '@/components/ui/domain/library/TemplateFilters.vue'
import ExerciseTemplates from '@/components/ui/domain/library/ExerciseTemplates.vue'
import Exercises from '@/components/ui/domain/library/Exercises.vue'
import type { MuscleGroup } from '@/models/MuscleGroupModel'
import { TemplateType, ExerciseType } from '@/components/ui/domain/library/LibraryEnum.ts'
// Multi-word component name for linting compliance
defineOptions({ name: 'LibraryView' })

const activeTab = ref<'templates' | 'workouts'>('templates')
const searchQuery = ref('')
const selectedType = ref('all')
const selectedMuscleGroups = ref<MuscleGroup[]>([])

function handleTabChange(tab: string) {
  if (tab === 'templates' || tab === 'workouts') {
    activeTab.value = tab
    // Reset search when switching tabs
    searchQuery.value = ''
  }
}

function handleTypeFilter(type: string) {
  selectedType.value = type
}

// Types for event payloads
interface Template {
  id: number
  name: string
  muscleGroups: string[]
  equipment: string
  isCustom: boolean
  icon: string
}

interface RecentSet {
  id: number
  weight: number
  reps: number
}

interface Exercise {
  id: number
  name: string
  templateName: string
  lastPerformed: Date
  totalSets: number
  lastWeight: number
  lastReps: number
  totalVolume: number
  progressTrend: number
  recentSets: RecentSet[]
  lastNote: string | null
}

function handleTemplateSelected(template: Template) {
  // Navigate to template details or create exercise from template
  console.log('Template selected:', template)
  // Use router if needed
  // router.push(`/template/${template.id}`)
}

function handleExerciseSelected(exercise: Exercise) {
  // Navigate to exercise details/edit
  console.log('Exercise selected:', exercise)
  // Use router if needed
  // router.push(`/exercise/${exercise.id}`)
}

function handleCreateNew() {
  if (activeTab.value === 'templates') {
    // Create new custom template
    console.log('Create new template')
    // router.push('/template/create')
  } else {
    // Create new standalone exercise
    console.log('Create new exercise')
    // router.push('/exercise/create')
  }
}
</script>
