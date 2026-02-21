<template>
  <span :class="badgeClasses">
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
interface Props {
  variant?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'info'
  size?: 'sm' | 'md' | 'lg'
  outline?: boolean
  pill?: boolean
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
  size: 'md',
  outline: false,
  pill: false,
})

// ======================
// COMPUTED
// ======================
const badgeClasses = computed(() => {
  const baseClasses = 'inline-flex items-center font-medium transition-colors'

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
    lg: 'px-3 py-1.5 text-sm',
  }

  const shapeClasses = props.pill ? 'rounded-full' : 'rounded'

  const variantClasses = {
    default: props.outline
      ? 'text-gray-300 border border-gray-600 bg-transparent'
      : 'text-gray-900 bg-gray-300',
    primary: props.outline
      ? 'text-blue-400 border border-blue-500 bg-transparent'
      : 'text-white bg-blue-600',
    secondary: props.outline
      ? 'text-gray-400 border border-gray-500 bg-transparent'
      : 'text-white bg-gray-600',
    success: props.outline
      ? 'text-green-400 border border-green-500 bg-transparent'
      : 'text-white bg-green-600',
    warning: props.outline
      ? 'text-yellow-400 border border-yellow-500 bg-transparent'
      : 'text-gray-900 bg-yellow-500',
    danger: props.outline
      ? 'text-red-400 border border-red-500 bg-transparent'
      : 'text-white bg-red-600',
    info: props.outline
      ? 'text-cyan-400 border border-cyan-500 bg-transparent'
      : 'text-white bg-cyan-600',
  }

  return [baseClasses, sizeClasses[props.size], shapeClasses, variantClasses[props.variant]].join(
    ' ',
  )
})
</script>
