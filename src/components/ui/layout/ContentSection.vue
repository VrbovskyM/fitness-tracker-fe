<template>
  <section :class="sectionClasses">
    <!-- Section Header -->
    <header v-if="title || subtitle || $slots.header" class="mb-6">
      <div v-if="$slots.header">
        <slot name="header" />
      </div>
      <div v-else>
        <h2 v-if="title" class="text-2xl font-bold text-white mb-2">{{ title }}</h2>
        <p v-if="subtitle" class="text-gray-400">{{ subtitle }}</p>
      </div>
    </header>

    <!-- Section Content -->
    <div :class="contentClasses">
      <slot />
    </div>

    <!-- Section Footer -->
    <footer v-if="$slots.footer" class="mt-6">
      <slot name="footer" />
    </footer>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  title?: string
  subtitle?: string
  spacing?: 'none' | 'sm' | 'md' | 'lg' | 'xl'
  background?: 'none' | 'subtle' | 'card'
}

const props = withDefaults(defineProps<Props>(), {
  spacing: 'md',
  background: 'none',
})

const sectionClasses = computed(() => {
  const baseClasses = 'w-full'

  const spacingClasses = {
    none: '',
    sm: 'py-4',
    md: 'py-6',
    lg: 'py-8',
    xl: 'py-12',
  }

  const backgroundClasses = {
    none: '',
    subtle: 'bg-gray-900/50 rounded-lg px-6',
    card: 'bg-gray-800 border border-gray-700 rounded-lg px-6',
  }

  return [baseClasses, spacingClasses[props.spacing], backgroundClasses[props.background]].join(' ')
})

const contentClasses = computed(() => {
  return 'space-y-4'
})
</script>
