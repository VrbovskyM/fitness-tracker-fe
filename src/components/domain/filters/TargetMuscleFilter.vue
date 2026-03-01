<template>
  <FilterTemplate
    title="Target Muscles"
    :show-filters="showFilters"
    :selected-items="selectedItems"
    v-model:searchQuery="searchQuery"
    :filtered-items="filteredItems"
    :toggle-filters="toggleFilters"
    :clear-selection="clearSelection"
    :is-item-selected="isItemSelected"
    :toggle-item="toggleItem"
    :show-search="true"
    search-placeholder="Search muscle..."
  >
  </FilterTemplate>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { ref, onMounted, watch } from 'vue'
import { useFilterLogic } from '@/composables/domain/useFilterLogic.ts'
import { MuscleService } from '@/services/MuscleService.ts'
import type { Muscle } from '@/models/MuscleModel.ts'
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel.ts'
import FilterTemplate from './FilterTemplate.vue'

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  exerciseTemplate?: ExerciseTemplate | null
}

// ======================
// PROPS
// ======================
const props = defineProps<Props>()

// ======================
// EMITS
// ======================
const emit = defineEmits<{
  'target-muscle-change': [Muscle[]]
}>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const muscleService = new MuscleService()

// ======================
// REACTIVE STATE
// ======================
const muscles = ref<Muscle[]>([])
const {
  showFilters,
  selectedItems,
  searchQuery,
  filteredItems,
  toggleFilters,
  clearSelection,
  isItemSelected,
  toggleItem,
} = useFilterLogic<Muscle>(muscles)

// ======================
// LIFECYCLE HOOKS
// ======================
onMounted(async () => {
  muscles.value = await muscleService.getAll()
  if (props.exerciseTemplate) {
    selectedItems.value = muscles.value.filter((m) =>
      props.exerciseTemplate?.targetMuscles?.includes(m.name as string),
    )
  }
})

// ======================
// WATCHERS
// ======================
watch(
  () => selectedItems.value,
  () => {
    emit('target-muscle-change', selectedItems.value)
    console.log('Selected target muscles:', selectedItems.value)
  },
  { deep: true },
)
</script>
