<template>
  <div class="max-w-md w-full mx-auto bg-main text-primary" :class="managingExercise ? 'p-4' : ''">
    <!-- Search Bar -->
    <div class="mb-4">
      <div class="relative">
        <AppInput
          v-model="searchQuery"
          type="search"
          size="md"
          background="surface"
          border-style="none"
          class="w-full pl-10"
          placeholder="Search exercises..."
        />
        <SearchIcon
          className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted pointer-events-none"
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
import { ref, onMounted, watch, inject } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import LibraryTabs from '@/components/domain/library/LibraryTabs.vue'
import Exercises from '@/components/domain/library/Exercises.vue'
import AppInput from '@/components/ui/base/AppInput.vue'
import type { Muscle } from '@/models/MuscleModel.ts'
import { TemplateType, ExerciseType } from '@/components/domain/library/LibraryEnum.ts'
import type { Equipment } from '@/models/EquipmentModel'
import type { BodyPart } from '@/models/BodyPartModel'
import type { TypeFilter } from '@/types'
import type { Exercise } from '@/models/ExerciseModel'
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel'

const route = useRoute()
const router = useRouter()

const managingExercise: Partial<Exercise> | null = inject('managingExercise', null)
const emit = defineEmits<{
  'exercise-selected': [exercise: Exercise | ExerciseTemplate]
}>()

// Initialize activeTab from URL query parameter, default to 'templates'
const activeTab = ref<'templates' | 'workouts'>('templates')
const searchQuery = ref('')
const selectedType = ref<TypeFilter>('all')
const selectedEquipment = ref<Equipment[]>([])
const selectedBodyParts = ref<BodyPart[]>([])
const selectedTargetMuscles = ref<Muscle[]>([])
const selectedSecondaryMuscles = ref<Muscle[]>([])

// Initialize tab from URL on component mount
onMounted(() => {
  const tabFromUrl = route.query.tab as string
  if (tabFromUrl === 'templates' || tabFromUrl === 'workouts') {
    activeTab.value = tabFromUrl
  } else {
    // If no tab specified in URL, set default tab and update URL
    activeTab.value = 'templates'
    router.replace({
      query: {
        ...route.query,
        tab: 'templates',
      },
    })
  }
})

// Watch for URL query changes (browser back/forward)
watch(
  () => route.query.tab,
  (newTab) => {
    if (newTab === 'templates' || newTab === 'workouts') {
      activeTab.value = newTab
    } else if (!newTab) {
      activeTab.value = 'templates'
    }
  },
)

function handleTabChange(tab: string) {
  if (tab === 'templates' || tab === 'workouts') {
    activeTab.value = tab

    // Update URL with the selected tab (using replace to avoid adding unnecessary history entries)
    router.replace({
      query: {
        ...route.query,
        tab: tab,
      },
    })

    // Reset search when switching tabs
    searchQuery.value = ''
    selectedType.value = 'all'
  }
}

function handleTypeFilter(type: TypeFilter) {
  selectedType.value = type
}
</script>
