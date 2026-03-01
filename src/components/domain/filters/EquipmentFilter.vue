<template>
  <FilterTemplate
    title="Equipments"
    :show-filters="showFilters"
    :selected-items="selectedItems"
    v-model:searchQuery="searchQuery"
    :filtered-items="filteredItems"
    :toggle-filters="toggleFilters"
    :clear-selection="clearSelection"
    :is-item-selected="isItemSelected"
    :toggle-item="toggleItem"
    :show-search="true"
    search-placeholder="Search equipment..."
  >
  </FilterTemplate>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { ref, onMounted, watch } from 'vue'
import { useFilterLogic } from '@/composables/domain/useFilterLogic.ts'
import { EquipmentService } from '@/services/EquipmentService.ts'
import type { Equipment } from '@/models/EquipmentModel.ts'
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
  'equipment-change': [Equipment[]]
}>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const equipmentService = new EquipmentService()

// ======================
// REACTIVE STATE
// ======================
const equipments = ref<Equipment[]>([])
const {
  showFilters,
  selectedItems,
  searchQuery,
  filteredItems,
  toggleFilters,
  clearSelection,
  isItemSelected,
  toggleItem,
} = useFilterLogic<Equipment>(equipments)

// ======================
// LIFECYCLE HOOKS
// ======================
onMounted(async () => {
  equipments.value = await equipmentService.getAll()
  if (props.exerciseTemplate) {
    selectedItems.value = equipments.value.filter((e) =>
      props.exerciseTemplate?.equipments?.includes(e.name as string),
    )
  }
})

// ======================
// WATCHERS
// ======================
watch(
  () => selectedItems.value,
  () => {
    emit('equipment-change', selectedItems.value)
  },
  { deep: true },
)
</script>
