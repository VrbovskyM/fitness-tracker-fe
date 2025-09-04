<template>
  <div class="bg-gray-900 border-b border-gray-700 shadow-sm">
    <div class="pb-3">
      <!-- Horizontal scrollable days -->
      <div class="flex gap-3 overflow-x-auto scrollbar-hide pb-1">
        <template v-if="props.isLoading">
          <DayPillSkeleton v-for="n in 3" :key="n" />
        </template>
        <DayPill v-for="day in props.days" :key="day.id" :day="day" />

        <!-- Add Day Button - Different design -->
        <button
          v-if="!props.isLoading"
          @click="modalStore.open('create-day')"
          :class="[
            'flex-shrink-0 rounded-md px-3 py-1.5 text-sm font-medium transition-colors whitespace-nowrap flex items-center gap-2',
            getSecondaryButtonColors('green'),
          ]"
        >
          <PlusIcon class-name="w-4 h-4" />
          Add Day
        </button>
      </div>
    </div>

    <CreateDayForm :exerciseDays="props.days" />
  </div>
</template>

<script setup lang="ts">
import DayPill from './DayPill.vue'
import CreateDayForm from '@/components/domain/exercise-day/CreateDayForm.vue'
import { PlusIcon } from '@/components/icons'
import { useTheme } from '@/composables/useTheme.ts'
import { useModalStore } from '@/stores/modalStore.ts'
import type { ExerciseDay } from '@/models/ExerciseDayModel.ts'

// ===== COMPOSABLES & SERVICES =====
const { getSecondaryButtonColors } = useTheme()
const modalStore = useModalStore()

// ===== PROPS & EMITS =====
const props = defineProps<{
  days: ExerciseDay[]
  isLoading: boolean
}>()
</script>

<style scoped>
.scrollbar-hide {
  /* Hide scrollbar for IE, Edge and Firefox */
  -ms-overflow-style: none;
  /* IE and Edge */
  scrollbar-width: none;
  /* Firefox */
}

/* Hide scrollbar for Chrome, Safari and Opera */
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
</style>
