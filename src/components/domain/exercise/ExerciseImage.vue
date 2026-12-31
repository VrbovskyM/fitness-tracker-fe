<template>
  <img
    v-if="imageSrc || size === 'fill'"
    :key="source"
    :src="source"
    :alt="name"
    :class="[sizes[size], { 'bg-elevated shrink-0 rounded-lg object-cover': size !== 'fill' }]"
    decoding="async"
    @error.once="($event.target as HTMLImageElement).src = fallback"
  />
  <div
    v-else
    class="bg-elevated rounded-md flex items-center justify-center shrink-0 text-muted"
    :class="sizes[size]"
  >
    <ExerciseIcon class-name="w-1/2 h-1/2" />
  </div>
</template>

<script setup lang="ts">
// ======================
// TYPES & INTERFACES
// ======================
interface IProps {
  imageSrc?: string
  name: string
  size?: 'small' | 'medium' | 'large' | 'fill'
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<IProps>(), {
  size: 'medium',
})

// ======================
// REACTIVE STATE
// ======================
const sizes = {
  small: 'w-8 h-8',
  medium: 'w-12 h-12',
  large: 'w-16 h-16',
  fill: 'w-full h-full',
}
const base = import.meta.env.BASE_URL
const fallback = base + 'default_img.png'

// ======================
// COMPUTED
// ======================
const source = computed((): string => {
  const url = props.imageSrc
  if (url?.startsWith('/media/')) return base + url.slice(1)
  return url?.startsWith('data:image/') || url?.startsWith('blob:') ? url : fallback
})
</script>
