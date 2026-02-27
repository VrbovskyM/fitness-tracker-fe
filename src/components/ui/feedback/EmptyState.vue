<template>
  <div :class="containerClasses">
    <!-- Icon -->
    <div class="">
      <slot name="icon">
        <component v-if="icon" :is="icon" class="w-12 h-12 mx-auto text-muted" />
        <div v-else class="text-6xl mb-4 opacity-50">💪</div>
      </slot>
    </div>

    <!-- Content -->
    <div class="text-center">
      <h3 v-if="title" class="text-lg font-medium text-muted mb-2">{{ title }}</h3>
      <p v-if="description" class="text-subtle text-sm mb-4">{{ description }}</p>

      <!-- Action slot -->
      <div v-if="$slots.action">
        <slot name="action" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { computed } from 'vue'
import type { Component } from 'vue'

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  title?: string
  description?: string
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'card'
  icon?: string | Component
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  variant: 'default',
  icon: undefined,
})

// ======================
// COMPUTED
// ======================
const containerClasses = computed(() => {
  const baseClasses = 'flex flex-col items-center justify-center text-center'

  const sizeClasses = {
    sm: 'py-4 px-2',
    md: 'py-12 px-6',
    lg: 'py-16 px-8',
  }

  const variantClasses = {
    default: '',
    card: 'bg-surface border border-muted rounded-lg',
  }

  return [baseClasses, sizeClasses[props.size], variantClasses[props.variant]].join(' ')
})
</script>
