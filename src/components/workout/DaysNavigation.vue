<template>
  <div class="bg-gray-900 border-b border-gray-700 shadow-sm">
    <div class="px-5 py-5">
      <!-- Horizontal scrollable days -->
      <div class="flex gap-3 overflow-x-auto scrollbar-hide pb-1">
        <DayPill v-for="day in days" :key="day.id" :day="day" />

        <!-- Add Day Button - Different design -->
        <button
          @click="modalStore.open('create-day')"
          :class="[
            'flex-shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap flex items-center gap-2',
            getSecondaryButtonColors('green'),
          ]"
        >
          <PlusIcon class-name="w-4 h-4" />
          Add Day
        </button>
      </div>
    </div>

    <CreateDayForm :exerciseDays="days" @add-day="addDay" />
  </div>
</template>

<script setup lang="ts">
import DayPill from './DayPill.vue'
import CreateDayForm from '@/components/forms/CreateDayForm.vue'
import { PlusIcon } from '@/components/icons'
import { useTheme } from '@/composables/useTheme'
import { useModalStore } from '@/stores/modalStore'
import type { ExerciseDay } from '@/models/ExerciseDayModel'

// ===== COMPOSABLES & SERVICES =====
const { getSecondaryButtonColors } = useTheme()
const modalStore = useModalStore()

// ===== PROPS & EMITS =====
const props = defineProps<{
  days: ExerciseDay[]
}>()

const emit = defineEmits<{
  'add-day': [day: ExerciseDay]
}>()

// ===== DAY MANAGEMENT =====
const addDay = (day: ExerciseDay) => {
  props.days.push(day)
  modalStore.close('create-day')
}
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
