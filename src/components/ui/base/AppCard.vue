<template>
  <div :class="cardClasses" v-bind="$attrs">
    <!-- Header Section -->
    <div v-if="$slots.header" class="p-4 border-b border-default">
      <slot name="header" />
    </div>

    <!-- Main Content -->
    <div :class="contentClasses">
      <slot />
    </div>

    <!-- Footer Section -->
    <div v-if="$slots.footer" class="p-4 border-t border-default">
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
    default: 'bg-surface border border-default',
    outlined: 'bg-transparent border border-subtle',
    elevated: 'bg-surface shadow-lg',
    ghost: 'bg-transparent',
  }

  const hoverClasses = props.hover ? 'hover:bg-hover' : ''
  const clickableClasses = props.clickable ? 'cursor-pointer hover:border-accent' : ''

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
