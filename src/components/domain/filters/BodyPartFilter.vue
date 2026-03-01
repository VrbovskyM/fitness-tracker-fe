<template>
  <FilterTemplate
    title="Body parts"
    :show-filters="showFilters"
    :selected-items="selectedItems"
    v-model:searchQuery="searchQuery"
    :filtered-items="filteredItems"
    :toggle-filters="toggleFilters"
    :clear-selection="clearSelection"
    :is-item-selected="isItemSelected"
    :toggle-item="toggleItem"
    :show-search="true"
    search-placeholder="Search body parts..."
  >
  </FilterTemplate>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { ref, onMounted, watch } from 'vue'
import { useFilterLogic } from '@/composables/domain/useFilterLogic.ts'
import { BodyPartService } from '@/services/BodyPartService.ts'
import type { BodyPart } from '@/models/BodyPartModel.ts'
import { ExerciseTemplate } from '@/models/ExerciseTemplateModel.ts'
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
  'body-part-change': [BodyPart[]]
}>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const equipmentService = new BodyPartService()

// ======================
// REACTIVE STATE
// ======================
const bodyParts = ref<BodyPart[]>([])
const {
  showFilters,
  selectedItems,
  searchQuery,
  filteredItems,
  toggleFilters,
  clearSelection,
  isItemSelected,
  toggleItem,
} = useFilterLogic<BodyPart>(bodyParts)

// ======================
// LIFECYCLE HOOKS
// ======================
onMounted(async () => {
  bodyParts.value = await equipmentService.getAll()
  if (props.exerciseTemplate) {
    selectedItems.value = bodyParts.value.filter((bp) =>
      props.exerciseTemplate?.bodyParts?.includes(bp.name as string),
    )
  }
})

// ======================
// WATCHERS
// ======================
watch(
  () => selectedItems.value,
  () => {
    emit('body-part-change', selectedItems.value)
  },
  { deep: true },
)
</script>
