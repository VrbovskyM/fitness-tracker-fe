<template>
  <span :class="pillClasses">
    <slot />
  </span>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { computed } from 'vue'

// ======================
// TYPES & INTERFACES
// ======================
type PillVariant = 'default' | 'primary' | 'secondary' | 'gray'
type PillSize = 'xs' | 'sm' | 'md'

interface Props {
  /** Visual style variant */
  variant?: PillVariant
  /** Size of the pill */
  size?: PillSize
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
  size: 'xs',
})

// ======================
// COMPUTED
// ======================
const pillClasses = computed(() => {
  const baseClasses = 'inline-flex items-center font-medium rounded-full'

  const sizeClasses = {
    xs: 'px-1.5 py-0.5 text-[10px] font-normal',
    sm: 'px-2 py-0.5 text-[10px] font-normal',
    md: 'px-2.5 py-1 text-xs font-medium',
  }

  const variantClasses = {
    // Blue: bg-blue-500/20 text-blue-300
    default: 'bg-accent-subtle text-accent-subtle',
    // Purple: bg-purple-500/20 text-purple-300
    primary: 'bg-accent-secondary-subtle text-accent-secondary-subtle',
    // Gray: bg-gray-500/20 text-gray-300
    secondary: 'bg-gray-subtle text-secondary',
    // Alternative gray
    gray: 'bg-gray-subtle text-secondary',
  }

  return [baseClasses, sizeClasses[props.size], variantClasses[props.variant]].join(' ')
})
</script>
