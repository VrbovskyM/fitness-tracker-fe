<template>
<!-- Muscle Groups Toggle -->
    <div class="mb-2 flex justify-between">
      <button
        @click="toggleMuscleGroups"
        class="flex items-center gap-2 text-xs text-gray-400 hover:text-gray-300 transition-all"
      >
        <svg
          class="w-3 h-3 transition-transform duration-200"
          :class="{ 'rotate-90': showMuscleGroups }"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M9 5l7 7-7 7"
          ></path>
        </svg>
        Muscle Groups
        <span class="text-[10px] text-gray-500">({{ selectedMuscleGroups.length }} selected)</span>
      </button>
      <button
              @click="selectedMuscleGroups = []"
              class="text-xs text-blue-500 hover:text-blue-300 transition-colors"
              :class="{ 'opacity-50 cursor-not-allowed': selectedMuscleGroups.length === 0 }"
              :disabled="selectedMuscleGroups.length === 0"
            >
              Clear
            </button>
    </div>

    <!-- Muscle Groups Filters -->
    <div v-if="showMuscleGroups" class="flex flex-wrap gap-1">
      <button
        v-for="muscle in muscleGroups"
        :key="muscle.id"
        @click="toggleMuscleGroup(muscle)"
        class="px-2 py-1 rounded-full text-xs font-medium transition-colors"
        :class="
          isMuscleGroupSelected(muscle.id)
            ? 'bg-blue-500 text-white'
            : 'bg-gray-700/50 text-gray-300 border-gray-600/50 hover:bg-gray-600/50'
        "
      >
        {{ muscle.name }}
      </button>
    </div>
</template>

<script setup lang="ts">
import { MuscleGroupService } from '@/services/MuscleGroupService'
import { ref, defineEmits, watch, onMounted } from 'vue'
import type { MuscleGroup } from '@/models/MuscleGroupModel'

const emit = defineEmits<{
  'muscle-group-change': [MuscleGroup[]]
}>()

const showMuscleGroups = ref(false)
const selectedMuscleGroups = ref<MuscleGroup[]>([])
const muscleGroups = ref<MuscleGroup[]>([])

const muscleGroupService = new MuscleGroupService()
onMounted(async () => {
  muscleGroups.value = await muscleGroupService.getAll()
})

function toggleMuscleGroups() {
  showMuscleGroups.value = !showMuscleGroups.value
}

const isMuscleGroupSelected = (muscleId: number) => {
  return selectedMuscleGroups.value.some(muscle => muscle.id === muscleId)
}

const toggleMuscleGroup = (muscle: MuscleGroup) => {
  const index = selectedMuscleGroups.value.indexOf(muscle)
  if (index > -1) {
    selectedMuscleGroups.value.splice(index, 1)
  } else {
    selectedMuscleGroups.value.push(muscle)
  }
}

watch(
  () => selectedMuscleGroups.value,
  () => {
    emit('muscle-group-change', selectedMuscleGroups.value)
  },
  { deep: true }
)
</script>