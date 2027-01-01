<template>
  <div
    v-bind="$attrs"
    class="gradient-surface-br backdrop-blur-sm rounded-md p-2 mb-1.5 border border-muted shadow-sm hover:shadow-md transition-all duration-200"
    :class="[
      props.class,
      {
        'cursor-pointer hover:border-subtle': !isReorderMode,
        'relative cursor-grab active:cursor-grabbing': isReorderMode,
      },
    ]"
    @click="!isReorderMode && $emit('click')"
  >
    <div
      v-if="isReorderMode"
      class="pointer-events-none absolute inset-0 rounded-md bg-main opacity-65"
    />

    <!-- Main Content Row -->
    <div class="flex items-center gap-2.5 mb-1.5">
      <!-- Drag Handle -->
      <DragHandle
        v-if="isReorderMode"
        glow
        class="drag-handle relative cursor-grab active:cursor-grabbing"
      />

      <!-- Content -->
      <div class="flex-1 min-w-0">
        <div class="flex flex-col ml-3.5">
          <!-- Training Plan Name -->
          <div class="flex items-center gap-1.5 mb-1">
            <h3 class="text-base font-medium text-primary truncate">
              {{ trainingPlan.name }}
            </h3>
          </div>

          <!-- Note/Description -->
          <p class="text-muted text-sm truncate">
            {{ trainingPlan.note || 'No description' }}
          </p>
        </div>
        <!-- Stats Row -->
        <div
          class="flex items-center gap-4 mt-2 ml-3.5"
          :class="isReorderMode ? 'text-muted' : 'text-subtle'"
        >
          <!-- Days Count -->
          <div class="flex items-center gap-1">
            <div class="w-1 h-1 bg-accent-secondary-stats rounded-full"></div>
            <span class="text-sm font-medium text-accent-secondary-stats">
              {{ (trainingPlan.exerciseDays || []).length }}
            </span>
            <span class="text-xs">
              {{ (trainingPlan.exerciseDays || []).length === 1 ? 'day' : 'days' }}
            </span>
          </div>

          <!-- Exercises Count -->
          <div class="flex items-center gap-1">
            <div class="w-1 h-1 bg-accent-stats rounded-full"></div>
            <span class="text-sm font-medium text-accent-stats">
              {{ (trainingPlan.exerciseDays || []).flatMap((day) => day.exercises || []).length }}
            </span>
            <span class="text-xs">
              {{
                (trainingPlan.exerciseDays || []).flatMap((day) => day.exercises || []).length === 1
                  ? 'exercise'
                  : 'exercises'
              }}
            </span>
          </div>
        </div>
      </div>

      <!-- Action Button -->
      <div class="flex-shrink-0">
        <!-- Menu Button (default state) -->
        <button
          ref="menuButton"
          @click.stop="popupStore.toggle(popupId)"
          class="w-8 h-10 flex items-center justify-center text-muted hover:text-secondary hover:bg-hover rounded-md transition-all duration-200"
        >
          <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path
              d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"
            />
          </svg>
        </button>
      </div>
    </div>

    <!-- Progress bar -->
    <div class="h-0.5 bg-elevated rounded-full overflow-hidden">
      <div
        class="h-full bg-accent-stats transition-all duration-500"
        :style="{ width: planFillPercent + '%' }"
      ></div>
    </div>
  </div>

  <!-- Training Plan Actions Menu -->
  <TrainingPlanActions
    :popup-id="popupId"
    :trigger-element="menuButton"
    @edit="$emit('edit')"
    @reorder="reorderPlans"
    @edit-days="emit('edit-days', trainingPlan.id)"
    @delete-training-plan="emit('delete-training-plan', trainingPlan.id)"
  />
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { ref, computed } from 'vue'
import type { TrainingPlan } from '@/models/TrainingPlanModel.ts'
import DragHandle from '@/components/ui/base/DragHandle.vue'
import TrainingPlanActions from './TrainingPlanActions.vue'
import { usePopupStore } from '@/stores/popupStore.ts'

// ======================
// COMPONENT OPTIONS
// ======================
defineOptions({
  inheritAttrs: false,
})

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  isReorderMode?: boolean
  class?: string
}

// ======================
// PROPS & MODELS
// ======================
const trainingPlan = defineModel('trainingPlan', {
  type: Object as () => TrainingPlan,
  required: true,
})
const props = defineProps<Props>()

// ======================
// EMITS
// ======================
const emit = defineEmits<{
  click: []
  edit: []
  'delete-training-plan': [trainingPlanId: string | number]
  'reorder-mode': [enable: boolean]
  'edit-days': [trainingPlanId: number]
}>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const popupStore = usePopupStore()

// ======================
// COMPUTED
// ======================
const popupId = computed(() => `training-plan-actions-${trainingPlan.value.id}`)

const planFillPercent = computed(() => {
  const days = (trainingPlan.value.exerciseDays || []).length
  const exercises = (trainingPlan.value.exerciseDays || []).flatMap((d) => d.exercises || []).length
  return Math.min(days * 10 + exercises * 3, 100)
})

// ======================
// REACTIVE STATE
// ======================
const menuButton = ref<HTMLElement | null>(null)

// ======================
// METHODS
// ======================

const reorderPlans = () => {
  emit('reorder-mode', true)
}
</script>
