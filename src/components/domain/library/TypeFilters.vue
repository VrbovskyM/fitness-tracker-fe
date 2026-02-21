<template>
  <div class="mb-4">
    <!-- Template Type Filters -->
    <div class="flex gap-2 mb-3">
      <button
        v-for="type in props.types"
        :key="type"
        @click="emit('type-filter-change', type as TypeFilter)"
        class="px-3 py-1.5 text-xs font-medium rounded-full transition-all border"
        :class="
          props.selectedType === type
            ? managingExercise
              ? 'bg-purple-400/20 text-purple-400 border-purple-400/30'
              : 'bg-blue-500/20 text-blue-300 border-blue-500/30'
            : 'bg-gray-700/50 text-gray-300 border-gray-600/50 hover:bg-gray-600/50'
        "
      >
        {{ getDisplayText(type) }}
      </button>
    </div>

    <BodyPartFilter @body-part-change="emit('body-part-change', $event)" />
    <TargetMuscleFilter @target-muscle-change="handleEmit($event)" />
    <SecondaryMuscleFilter @secondary-muscle-change="emit('secondary-muscle-change', $event)" />
    <EquipmentFilter @equipment-change="emit('equipment-change', $event)" />
  </div>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { inject, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  TemplateType,
  TemplateTypeLabels,
  ExerciseType,
  ExerciseTypeLabels,
} from '@/components/domain/library/LibraryEnum.ts'
import type { Muscle } from '@/models/MuscleModel.ts'
import type { BodyPart } from '@/models/BodyPartModel.ts'
import type { Equipment } from '@/models/EquipmentModel.ts'
import type { TypeFilter } from '@/types'
import type { Exercise } from '@/models/ExerciseModel.ts'
import BodyPartFilter from '@/components/domain/filters/BodyPartFilter.vue'
import TargetMuscleFilter from '@/components/domain/filters/TargetMuscleFilter.vue'
import SecondaryMuscleFilter from '@/components/domain/filters/SecondaryMuscleFilter.vue'
import EquipmentFilter from '@/components/domain/filters/EquipmentFilter.vue'

// ======================
// PROVIDE / INJECT
// ======================
const managingExercise: Partial<Exercise> | null = inject('managingExercise', null)

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  selectedType?: string
  types: string[]
}

// ======================
// PROPS
// ======================
const props = defineProps<Props>()

// ======================
// EMITS
// ======================
const emit = defineEmits<{
  'type-filter-change': [TypeFilter]
  'secondary-muscle-change': [Muscle[]]
  'target-muscle-change': [Muscle[]]
  'body-part-change': [BodyPart[]]
  'equipment-change': [Equipment[]]
}>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const { t } = useI18n()

// ======================
// METHODS
// ======================
function handleEmit(event: any) {
  emit('target-muscle-change', event)
  console.log('Selected target muscles:', event)
}

const getDisplayText = (type: string) => {
  if (type in TemplateTypeLabels) {
    return t(TemplateTypeLabels[type as TemplateType])
  }
  if (type in ExerciseTypeLabels) {
    return t(ExerciseTypeLabels[type as ExerciseType])
  }
  return type.charAt(0).toUpperCase() + type.slice(1)
}

// ======================
// WATCHERS
// ======================
watch(
  () => props.types,
  (newTypes) => {
    if (
      Array.isArray(newTypes) &&
      newTypes.length > 0 &&
      (!props.selectedType || !newTypes.includes(props.selectedType))
    ) {
      emit('type-filter-change', newTypes[0] as TypeFilter)
    }
  },
  { immediate: true },
)
</script>
