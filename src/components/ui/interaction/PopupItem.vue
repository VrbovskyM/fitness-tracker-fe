<template>
  <button
    class="w-full flex items-center gap-3 px-3 py-2 text-left transition-colors"
    :class="itemClasses"
    @click="handleClick"
  >
    <!-- Icon slot -->
    <span v-if="$slots.icon" class="flex-shrink-0">
      <slot name="icon" />
    </span>

    <!-- Content -->
    <div class="flex-1 min-w-0">
      <div class="flex items-center justify-between">
        <span class="text-sm font-medium">{{ label }}</span>
        <span v-if="shortcut" class="text-xs opacity-60 ml-2">{{ shortcut }}</span>
      </div>
      <p v-if="description" class="opacity-75 mt-0.5">{{ description }}</p>
    </div>
  </button>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { computed, inject } from 'vue'
import { usePopupStore } from '@/stores/popupStore.ts'

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  label: string
  description?: string
  shortcut?: string
  variant?: 'default' | 'danger'
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  description: '',
  shortcut: '',
  variant: 'default',
})

// ======================
// EMITS
// ======================
const emit = defineEmits<{
  click: []
}>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const popupStore = usePopupStore()

// ======================
// PROVIDE / INJECT
// ======================
const popupId = inject<string>('popupId', '')

// ======================
// COMPUTED
// ======================
const itemClasses = computed(() => {
  const baseClasses = 'hover:bg-gray-700 focus:bg-gray-700 focus:outline-none'

  if (props.variant === 'danger') {
    return `${baseClasses} text-red-400 hover:text-red-300 hover:bg-red-900/20`
  }

  return `${baseClasses} text-gray-300 hover:text-white`
})

// ======================
// METHODS
// ======================
const handleClick = () => {
  emit('click')

  if (popupId) {
    popupStore.close(popupId)
  }
}
</script>
