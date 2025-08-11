<template>
  <div :class="headerClasses" @click="handleClick">
    <!-- Training Plan Info -->
    <div class="flex-1">
      <h3 :class="titleClasses">
        {{ plan?.name || 'Unnamed Plan' }}
      </h3>

      <p v-if="plan?.description" :class="descriptionClasses">
        {{ plan.description }}
      </p>

      <!-- Stats -->
      <div v-if="showStats" class="flex items-center gap-4 mt-2">
        <span v-if="plan?.exerciseDays?.length" class="text-xs text-gray-500">
          {{ plan.exerciseDays.length }} days
        </span>

        <span v-if="totalExercises > 0" class="text-xs text-gray-500">
          {{ totalExercises }} exercises
        </span>

        <span v-if="plan?.createdAt" class="text-xs text-gray-500">
          Created {{ formatDate(plan.createdAt) }}
        </span>
      </div>
    </div>

    <!-- Badge/Status -->
    <div v-if="$slots.badge" class="flex-shrink-0">
      <slot name="badge" />
    </div>

    <!-- Action slot -->
    <div v-if="$slots.action" class="flex-shrink-0">
      <slot name="action" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface ExerciseDay {
  id: number
  name: string
  exercises?: Array<{ id: number }>
}

interface TrainingPlan {
  id?: number
  name?: string
  description?: string
  order?: number
  createdAt?: string | Date
  exerciseDays?: ExerciseDay[]
}

interface Props {
  plan?: TrainingPlan | null
  clickable?: boolean
  showStats?: boolean
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'compact' | 'detailed'
}

const props = withDefaults(defineProps<Props>(), {
  clickable: false,
  showStats: true,
  size: 'md',
  variant: 'default',
})

const emit = defineEmits<{
  click: [plan: TrainingPlan]
}>()

const handleClick = () => {
  if (props.clickable && props.plan) {
    emit('click', props.plan)
  }
}

const headerClasses = computed(() => {
  const baseClasses = 'flex items-start gap-4'
  const clickableClasses = props.clickable
    ? 'cursor-pointer hover:bg-white/5 rounded-lg transition-colors p-3 -m-3'
    : ''

  return [baseClasses, clickableClasses].join(' ')
})

const titleClasses = computed(() => {
  const sizeClasses = {
    sm: 'text-base font-medium',
    md: 'text-lg font-semibold',
    lg: 'text-xl font-bold',
  }

  return ['text-white mb-1', sizeClasses[props.size]].join(' ')
})

const descriptionClasses = computed(() => {
  const sizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  }

  return ['text-gray-400 leading-relaxed', sizeClasses[props.size]].join(' ')
})

const totalExercises = computed(() => {
  if (!props.plan?.exerciseDays) return 0

  return props.plan.exerciseDays.reduce((total, day) => {
    return total + (day.exercises?.length || 0)
  }, 0)
})

const formatDate = (date: string | Date): string => {
  const d = new Date(date)
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
</script>
