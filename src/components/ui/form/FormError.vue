<template>
  <div v-if="error" :class="errorClasses">
    <svg class="w-4 h-4 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
      <path
        fill-rule="evenodd"
        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
        clip-rule="evenodd"
      />
    </svg>
    <span>{{ error }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  error?: string | null
  size?: 'sm' | 'md' | 'lg'
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
})

const errorClasses = computed(() => {
  const baseClasses = 'flex items-start text-red-400 mt-1'

  const sizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-filters',
  }

  return [baseClasses, sizeClasses[props.size]].join(' ')
})
</script>
