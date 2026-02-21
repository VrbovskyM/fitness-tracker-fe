<template>
  <div :class="cardClasses" v-bind="$attrs">
    <!-- Header Section -->
    <div v-if="$slots.header" class="p-4 border-b border-gray-700">
      <slot name="header" />
    </div>

    <!-- Main Content -->
    <div :class="contentClasses">
      <slot />
    </div>

    <!-- Footer Section -->
    <div v-if="$slots.footer" class="p-4 border-t border-gray-700">
      <slot name="footer" />
    </div>
  </div>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { computed } from 'vue'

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
  variant?: 'default' | 'outlined' | 'elevated' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  padding?: boolean
  hover?: boolean
  clickable?: boolean
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
  size: 'md',
  padding: true,
  hover: false,
  clickable: false,
})

// ======================
// COMPUTED
// ======================
const cardClasses = computed(() => {
  const baseClasses = 'rounded-md transition-colors'

  const variantClasses = {
    default: 'bg-gray-800 border border-gray-700',
    outlined: 'bg-transparent border border-gray-600',
    elevated: 'bg-gray-800 shadow-lg shadow-black/20',
    ghost: 'bg-transparent',
  }

  const hoverClasses = props.hover ? 'hover:bg-gray-700/50' : ''
  const clickableClasses = props.clickable ? 'cursor-pointer hover:border-blue-500/50' : ''

  return [baseClasses, variantClasses[props.variant], hoverClasses, clickableClasses].join(' ')
})

const contentClasses = computed(() => {
  if (!props.padding) return ''

  const paddingClasses = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  }

  return paddingClasses[props.size]
})
</script>
