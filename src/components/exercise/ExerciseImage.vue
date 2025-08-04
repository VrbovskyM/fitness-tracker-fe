<template>
  <div
    :class="['bg-gray-700 rounded-lg flex items-center justify-center flex-shrink-0', sizeClasses]"
  >
    <img
      v-if="!imageError && (imageUrl || hasValidImageUrl)"
      :src="imageUrl || '/default_img.png'"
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
import { computed, ref } from 'vue'
import ExerciseIcon from '@/components/icons/ExerciseIcon.vue'

interface Props {
  imageUrl?: string
  name: string
  size?: 'small' | 'medium' | 'large'
}

const props = withDefaults(defineProps<Props>(), {
  size: 'medium',
})

const imageError = ref(false)

const hasValidImageUrl = computed(() => {
  return props.imageUrl && props.imageUrl.length > 0 && !props.imageUrl.includes('undefined')
})

const handleImageError = () => {
  imageError.value = true
}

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
