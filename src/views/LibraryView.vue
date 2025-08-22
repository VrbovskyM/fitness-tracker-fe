<template>
  <div class="max-w-md mx-auto bg-gray-900 min-h-screen text-white">
    <!-- Search Bar -->
    <div class="mb-4">
      <div class="relative">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search exercises..."
          class="w-full bg-gray-800/60 text-white text-sm px-4 py-2 pl-10 rounded-lg border border-gray-700/30 focus:outline-none focus:border-blue-400 transition-all"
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
      @muscle-group-change="selectedMuscleGroups = $event"
    />

    <!-- Content Area -->
    <div class="pb-20">
      <!-- Templates List -->
      <ExerciseTemplates
        v-if="activeTab === 'templates'"
        :search-query="searchQuery"
        :type-filter="selectedType"
        :muscle-group-filters="selectedMuscleGroups"
      />

      <!-- Exercises/Workouts List -->
      <Exercises
        v-if="activeTab === 'workouts'"
        :search-query="searchQuery"
        :type-filter="selectedType"
        :muscle-group-filters="selectedMuscleGroups"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import LibraryTabs from '@/components/ui/domain/library/LibraryTabs.vue'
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
</script>
