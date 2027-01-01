<template>
  <div
    v-show="showingLibrary"
    class="max-w-md w-full mx-auto bg-main text-primary"
    :class="isExercisePicker ? 'p-4' : ''"
  >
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
      @equipment-change="selectedEquipment = $event"
      @body-part-change="selectedBodyParts = $event"
      @target-muscle-change="selectedTargetMuscles = $event"
      @secondary-muscle-change="selectedSecondaryMuscles = $event"
    />

    <!-- Content Area -->
    <div class="pb-20">
      <!-- Templates List -->
      <div v-show="activeTab === 'templates'">
        <ExerciseTemplates
          v-if="showingLibrary"
          :activeTab="activeTab"
          :search-query="debouncedQuery"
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
          ref="exercises"
          :visible="showingLibrary"
          :activeTab="activeTab"
          :search-query="debouncedQuery"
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
  <RouterView
    v-if="!isExercisePicker"
    @saved="exercises?.refreshPage($event)"
    @template-renamed="exercises?.refreshPage($event)"
  />
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { refDebounced } from '@vueuse/core'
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

// ======================
// EMITS
// ======================
const emit = defineEmits<{
  'exercise-selected': [exercise: Exercise | ExerciseTemplate]
}>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const route = useRoute()
const router = useRouter()

// ======================
// PROVIDE / INJECT
// ======================
const isExercisePicker = inject('isExercisePicker', false)

// ======================
// REACTIVE STATE
// ======================
const exercises = useTemplateRef<InstanceType<typeof Exercises>>('exercises')
const activeTab = ref<'templates' | 'workouts'>('templates')
const searchQuery = ref('')
const debouncedQuery = refDebounced(searchQuery, 200)
const selectedType = ref<TypeFilter>('all')
const selectedEquipment = ref<Equipment[]>([])
const selectedBodyParts = ref<BodyPart[]>([])
const selectedTargetMuscles = ref<Muscle[]>([])
const selectedSecondaryMuscles = ref<Muscle[]>([])

// ======================
// COMPUTED
// ======================
const showingLibrary = computed(() => isExercisePicker || route.name === 'Library')

// ======================
// METHODS
// ======================
function handleTabChange(tab: string): void {
  if (tab === 'templates' || tab === 'workouts') {
    activeTab.value = tab
    selectedType.value = 'all'
    router.replace({ query: { ...route.query, tab } })
  }
}

function handleTypeFilter(type: TypeFilter): void {
  selectedType.value = type
}

// ======================
// WATCHERS
// ======================
watch(
  [showingLibrary, () => route.query.tab],
  ([visible, tab]) => {
    if (visible) activeTab.value = tab === 'workouts' ? 'workouts' : 'templates'
  },
  { immediate: true },
)

// ======================
// LIFECYCLE HOOKS
// ======================
onMounted(() => {
  if (showingLibrary.value && route.query.tab !== activeTab.value) {
    router.replace({ query: { ...route.query, tab: activeTab.value } })
  }
})
</script>
