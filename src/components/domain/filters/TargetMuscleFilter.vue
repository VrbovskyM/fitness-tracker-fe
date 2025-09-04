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
import { useFilterLogic } from '@/composables/domain/useFilterLogic.ts'
import { MuscleService } from '@/services/MuscleService.ts'
import type { Muscle } from '@/models/MuscleModel.ts'
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel.ts';

const props = defineProps<{
  exerciseTemplate?: ExerciseTemplate | null
}>()
const emit = defineEmits<{
  'target-muscle-change': [Muscle[]]
}>()

const muscles = ref<Muscle[]>([])
const muscleService = new MuscleService()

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

onMounted(async () => {
  muscles.value = await muscleService.getAll()
  if (props.exerciseTemplate) {
    selectedItems.value = muscles.value.filter(m => props.exerciseTemplate?.targetMuscles?.includes(m.name as string))
  }
})

watch(
  () => selectedItems.value,
  () => {
    emit('target-muscle-change', selectedItems.value)
    console.log('Selected target muscles:', selectedItems.value)
  },
  { deep: true },
)
</script>
