<template>
  <div :class="spinnerClasses">
    <svg class="animate-spin" :class="sizeClasses" fill="none" viewBox="0 0 24 24">
      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
      <path
        class="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>

    <span v-if="label" :class="labelClasses">{{ label }}</span>
  </div>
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
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  color?: 'default' | 'primary' | 'secondary' | 'white'
  label?: string
  centered?: boolean
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  color: 'default',
  centered: false,
})

// ======================
// COMPUTED
// ======================
const spinnerClasses = computed(() => {
  const baseClasses = 'inline-flex items-center'
  const centerClasses = props.centered ? 'justify-center' : ''
  const colorClasses = {
    default: 'text-gray-400',
    primary: 'text-blue-500',
    secondary: 'text-gray-600',
    white: 'text-white',
  }

  return [baseClasses, centerClasses, colorClasses[props.color]].join(' ')
})

const sizeClasses = computed(() => {
  const sizes = {
    xs: 'w-3 h-3',
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12',
  }

  return sizes[props.size]
})

const labelClasses = computed(() => {
  const baseClasses = 'ml-2 text-sm text-gray-400'
  return baseClasses
})
</script>
