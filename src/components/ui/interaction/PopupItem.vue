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
        <span v-if="shortcut" class="text-xs text-muted ml-2">{{ shortcut }}</span>
      </div>
      <p v-if="description" class="text-muted text-xs mt-0.5">{{ description }}</p>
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
  if (props.variant === 'danger') {
    return 'hover:bg-danger-bg-hover focus:bg-danger-bg-hover focus:outline-none text-danger-text hover:text-danger-hover'
  }

  return 'hover:bg-elevated focus:bg-elevated focus:outline-none text-secondary hover:text-primary'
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
