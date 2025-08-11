<template>
  <div :class="containerClasses">
    <!-- Icon -->
    <div :class="iconContainerClasses">
      <slot name="icon">
        <svg class="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
          />
        </svg>
      </slot>
    </div>

    <!-- Content -->
    <div class="text-center">
      <h3 v-if="title" class="text-lg font-medium text-gray-300 mb-2">{{ title }}</h3>
      <p v-if="description" class="text-gray-400 mb-4">{{ description }}</p>

      <!-- Action slot -->
      <div v-if="$slots.action">
        <slot name="action" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  title?: string
  description?: string
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'card'
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  variant: 'default',
})

const containerClasses = computed(() => {
  const baseClasses = 'flex flex-col items-center justify-center text-center'

  const sizeClasses = {
    sm: 'py-8 px-4',
    md: 'py-12 px-6',
    lg: 'py-16 px-8',
  }

  const variantClasses = {
    default: '',
    card: 'bg-gray-800 border border-gray-700 rounded-lg',
  }

  return [baseClasses, sizeClasses[props.size], variantClasses[props.variant]].join(' ')
})

const iconContainerClasses = computed(() => {
  return 'mb-4'
})
</script>
