<template>
  <div :class="groupClasses">
    <slot />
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
  spacing?: 'none' | 'sm' | 'md' | 'lg'
  direction?: 'vertical' | 'horizontal'
  align?: 'start' | 'center' | 'end'
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  spacing: 'md',
  direction: 'vertical',
  align: 'start',
})

// ======================
// COMPUTED
// ======================
const groupClasses = computed(() => {
  const baseClasses = 'w-full'

  const directionClasses = {
    vertical: 'flex flex-col',
    horizontal: 'flex flex-row items-center',
  }

  const spacingClasses = {
    none: '',
    sm: props.direction === 'vertical' ? 'space-y-2' : 'space-x-2',
    md: props.direction === 'vertical' ? 'space-y-4' : 'space-x-4',
    lg: props.direction === 'vertical' ? 'space-y-6' : 'space-x-6',
  }

  const alignClasses = {
    start: props.direction === 'vertical' ? 'items-start' : 'justify-start',
    center: props.direction === 'vertical' ? 'items-center' : 'justify-center',
    end: props.direction === 'vertical' ? 'items-end' : 'justify-end',
  }

  return [
    baseClasses,
    directionClasses[props.direction],
    spacingClasses[props.spacing],
    alignClasses[props.align],
  ].join(' ')
})
</script>
