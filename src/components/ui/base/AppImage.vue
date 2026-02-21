<template>
  <div :class="containerClasses">
    <img
      v-if="!hasError && src"
      :src="src"
      :alt="alt"
      :class="imageClasses"
      @load="hasError = false"
      @error="handleError"
    />

    <!-- Fallback content -->
    <div v-else :class="fallbackClasses">
      <slot name="fallback">
        <svg class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      </slot>
    </div>
  </div>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { ref, computed, watch } from 'vue'

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  src?: string
  alt?: string
  fallbackSrc?: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
  shape?: 'square' | 'rounded' | 'circle'
  objectFit?: 'cover' | 'contain' | 'fill' | 'scale-down' | 'none'
  loading?: 'lazy' | 'eager'
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  alt: '',
  size: 'md',
  shape: 'rounded',
  objectFit: 'cover',
  loading: 'lazy',
})

// ======================
// REACTIVE STATE
// ======================
const hasError = ref(false)

// ======================
// COMPUTED
// ======================
const containerClasses = computed(() => {
  const baseClasses = 'relative flex items-center justify-center overflow-hidden bg-gray-700'

  const sizeClasses = {
    xs: 'w-6 h-6',
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-20 h-20',
    '2xl': 'w-24 h-24',
  }

  const shapeClasses = {
    square: '',
    rounded: 'rounded-lg',
    circle: 'rounded-full',
  }

  return [baseClasses, sizeClasses[props.size], shapeClasses[props.shape]].join(' ')
})

const imageClasses = computed(() => {
  const baseClasses = 'w-full h-full'
  const objectFitClasses = `object-${props.objectFit}`

  return [baseClasses, objectFitClasses].join(' ')
})

const fallbackClasses = computed(() => {
  return 'w-full h-full flex items-center justify-center text-gray-400'
})

// ======================
// METHODS
// ======================
const handleError = () => {
  if (props.fallbackSrc && !hasError.value) {
    hasError.value = true
    return
  }
  hasError.value = true
}

// ======================
// WATCHERS
// ======================
watch(
  () => props.src,
  () => {
    hasError.value = false
  },
)
</script>
