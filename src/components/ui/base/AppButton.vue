<template>
  <button :class="buttonClasses" :disabled="disabled" @click="handleClick">
    <component v-if="icon && iconPosition === 'left'" :is="icon" :class="iconClasses" />
    <span v-if="$slots.default" :class="textClasses">
      <slot />
    </span>
    <component v-if="icon && iconPosition === 'right'" :is="icon" :class="iconClasses" />
  </button>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { computed } from 'vue'
import type { Component } from 'vue'
import { useTheme, type ButtonVariant, type ButtonIntent } from '@/composables/useTheme'

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  /** Button visual style variant */
  variant?: ButtonVariant
  /** Semantic intent/color of the button */
  intent?: ButtonIntent
  /** Disabled state */
  disabled?: boolean
  /** Icon component to display */
  icon?: Component
  /** Position of the icon */
  iconPosition?: 'left' | 'right'
  /** Icon-only button (hides text visually but keeps it for screen readers) */
  iconOnly?: boolean
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  intent: 'default',
  disabled: false,
  iconPosition: 'left',
  iconOnly: false,
})

// ======================
// EMITS
// ======================
const emit = defineEmits<{
  click: [event: Event]
}>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const { getButtonClasses } = useTheme()

// ======================
// COMPUTED
// ======================
const buttonClasses = computed(() => {
  const baseClasses = 'font-medium text-sm rounded-md flex items-center justify-center'

  // Get semantic color classes from theme system
  const colorClasses = getButtonClasses(props.variant, props.intent)

  // Spacing based on content
  let spacingClasses = ''
  if (props.iconOnly) {
    spacingClasses = 'p-2'
  } else if (props.icon) {
    spacingClasses = 'px-4 py-2 gap-2'
  } else {
    spacingClasses = 'px-4 py-2'
  }

  // Disabled state classes
  const disabledClasses = props.disabled
    ? 'opacity-50 cursor-not-allowed'
    : 'cursor-pointer transition-colors'

  return `${baseClasses} ${colorClasses} ${spacingClasses} ${disabledClasses}`.trim()
})

const iconClasses = computed(() => {
  if (props.iconOnly) {
    return 'w-5 h-5'
  }
  return 'w-4 h-4'
})

const textClasses = computed(() => {
  if (props.iconOnly) {
    return 'sr-only'
  }
  return ''
})

// ======================
// METHODS
// ======================
const handleClick = (event: Event) => {
  if (props.disabled) return
  emit('click', event)
}
</script>
