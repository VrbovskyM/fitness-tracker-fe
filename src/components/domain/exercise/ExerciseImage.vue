<template>
  <div
    :class="[
      'bg-gray-700 rounded-md flex items-center justify-center flex-shrink-0',
      sizeClasses,
      $props.class,
    ]"
  >
    <img
      v-if="props.gifUrl"
      :src="props.gifUrl || '/default_img.png'"
      :alt="name"
      class="w-full h-full object-cover rounded-lg"
    />
    <div v-else class="flex items-center justify-center text-gray-400">
      <ExerciseIcon :class="iconSizeClasses" />
    </div>
  </div>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { computed } from 'vue'
import ExerciseIcon from '../../icons/ExerciseIcon.vue'

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  gifUrl?: string
  name: string
  size?: 'small' | 'medium' | 'large'
  class?: string
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  size: 'medium',
  class: '',
})

// ======================
// COMPUTED
// ======================
const sizeClasses = computed(() => {
  switch (props.size) {
    case 'small':
      return 'w-8 h-8'
    case 'medium':
      return 'w-12 h-12'
    case 'large':
      return 'w-16 h-16'
    default:
      return 'w-12 h-12'
  }
})

const iconSizeClasses = computed(() => {
  switch (props.size) {
    case 'small':
      return 'w-4 h-4'
    case 'medium':
      return 'w-6 h-6'
    case 'large':
      return 'w-8 h-8'
    default:
      return 'w-6 h-6'
  }
})
</script>
