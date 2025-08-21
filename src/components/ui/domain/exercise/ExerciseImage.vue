<template>
  <div
    :class="['bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0', sizeClasses, $props.class]"
  >
    <img
      v-if="!imageError && (displayImageUrl || hasValidImageUrl)"
      :src="displayImageUrl || '/default_img.png'"
      :alt="name"
      class="w-full h-full object-cover rounded-lg"
      @error="handleImageError"
    />
    <div v-else class="flex items-center justify-center text-gray-400">
      <ExerciseIcon :class="iconSizeClasses" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, onUnmounted } from 'vue'
import ExerciseIcon from '../../../icons/ExerciseIcon.vue'

interface Props {
  imageUrl?: string | Blob
  name: string
  size?: 'small' | 'medium' | 'large'
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  size: 'medium',
  class: '',
})

const imageError = ref(false)
const blobUrl = ref<string>()

const displayImageUrl = computed(() => {
  if (blobUrl.value) {
    return blobUrl.value
  }
  
  if (typeof props.imageUrl === 'string') {
    return props.imageUrl
  }
  
  return undefined
})

const hasValidImageUrl = computed(() => {
  const url = displayImageUrl.value
  return url && url.length > 0 && !url.includes('undefined')
})

const handleImageError = () => {
  imageError.value = true
}

// Watch for imageUrl changes and handle blob conversion
watch(
  () => props.imageUrl,
  (newImageUrl) => {
    // Clean up previous blob URL
    if (blobUrl.value) {
      URL.revokeObjectURL(blobUrl.value)
      blobUrl.value = undefined
    }
    
    // If new imageUrl is a blob, create object URL
    if (newImageUrl instanceof Blob) {
      blobUrl.value = URL.createObjectURL(newImageUrl)
      imageError.value = false // Reset error state when new blob is provided
    }
  },
  { immediate: true }
)

// Cleanup on unmount
onUnmounted(() => {
  if (blobUrl.value) {
    URL.revokeObjectURL(blobUrl.value)
  }
})

const sizeClasses = computed(() => {
  switch (props.size) {
    case 'small':
      return 'w-8 h-8'
    case 'medium':
      return 'w-12 h-12'
    case 'large':
      return 'w-16 h-16'
    default:
      return 'w-12 h-12'
  }
})

const iconSizeClasses = computed(() => {
  switch (props.size) {
    case 'small':
      return 'w-4 h-4'
    case 'medium':
      return 'w-6 h-6'
    case 'large':
      return 'w-8 h-8'
    default:
      return 'w-6 h-6'
  }
})
</script>