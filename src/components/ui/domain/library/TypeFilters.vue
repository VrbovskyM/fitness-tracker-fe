<template>
  <div class="mb-4">
    <!-- Template Type Filters -->
    <div class="flex gap-2 mb-3">
      <button
        v-for="type in props.types"
        :key="type"
        @click="emit('type-filter-change', type)"
        class="px-3 py-1.5 text-xs font-medium rounded-full transition-all border"
        :class="
          props.selectedType === type
            ? 'bg-blue-500/20 text-blue-300 border-blue-500/30'
            : 'bg-gray-700/50 text-gray-300 border-gray-600/50 hover:bg-gray-600/50'
        "
      >
        {{ getDisplayText(type) }}
      </button>
    </div>

    <!-- Muscle Groups Toggle -->
    <MuscleGroupFilter @muscle-group-change="emit('muscle-group-change', $event)" />
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n' // Add this import

import {
  TemplateType,
  TemplateTypeLabels,
  ExerciseType,
  ExerciseTypeLabels,
} from '@/components/ui/domain/library/LibraryEnum.ts'
import type { MuscleGroup } from '@/models/MuscleGroupModel'
const props = defineProps<{
  selectedType?: string
  types: string[]
}>()
const { t } = useI18n()
const emit = defineEmits<{
  'muscle-group-change': [MuscleGroup[]]
  'type-filter-change': [string]
}>()

const getDisplayText = (type: string) => {
  // Try TemplateTypeLabels first
  if (type in TemplateTypeLabels) {
    return t(TemplateTypeLabels[type as TemplateType])
  }
  // Try ExerciseTypeLabels
  if (type in ExerciseTypeLabels) {
    return t(ExerciseTypeLabels[type as ExerciseType])
  }
  // Fallback to capitalized type
  return type.charAt(0).toUpperCase() + type.slice(1)
}

// Watch for changes to types and select/emit the first one if available
watch(
  () => props.types,
  (newTypes) => {
    // Only auto-select if the current selectedType is not in the new types
    if (
      Array.isArray(newTypes) &&
      newTypes.length > 0 &&
      (!props.selectedType || !newTypes.includes(props.selectedType))
    ) {
      emit('type-filter-change', newTypes[0])
    }
  },
  { immediate: true },
)
</script>
