<template>
  <label :for="props.for" :class="labelClasses">
    <slot />
    <span v-if="required" class="text-red-500 ml-1">*</span>
  </label>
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
  for?: string
  required?: boolean
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'inline'
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  variant: 'default',
})

// ======================
// COMPUTED
// ======================
const labelClasses = computed(() => {
  const baseClasses = 'font-medium text-gray-300'

  const sizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-filters',
  }

  const variantClasses = {
    default: 'block mb-2',
    inline: 'inline-flex items-center',
  }

  return [baseClasses, sizeClasses[props.size], variantClasses[props.variant]].join(' ')
})
</script>
