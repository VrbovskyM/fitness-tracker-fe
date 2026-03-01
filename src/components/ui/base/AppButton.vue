<template>
  <button :type="type" :class="buttonClasses" :disabled="disabled" @click="handleClick">
    <component v-if="icon && iconPosition === 'left'" :is="icon" :class-name="iconClasses" />
    <span v-if="$slots.default" :class="textClasses">
      <slot />
    </span>
    <component v-if="icon && iconPosition === 'right'" :is="icon" :class-name="iconClasses" />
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
  /** Button type attribute */
  type?: 'button' | 'submit' | 'reset'
  /** Icon component to display */
  icon?: Component
  /** Position of the icon */
  iconPosition?: 'left' | 'right'
  /** Icon-only button (hides text visually but keeps it for screen readers) */
  iconOnly?: boolean
  /** Border style - 'full' (default) or 'none' */
  border?: 'full' | 'none'
  /** Icon size - 'sm' (3.5), 'md' (4), 'lg' (5) */
  iconSize?: 'sm' | 'md' | 'lg'
  /** Gap between icon and text - 'sm' (1.5), 'md' (2), 'lg' (3) */
  gap?: 'sm' | 'md' | 'lg'
  /** Additional CSS classes (for custom spacing, etc.) */
  class?: string
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  intent: 'default',
  disabled: false,
  type: 'button',
  iconPosition: 'left',
  iconOnly: false,
  border: 'full',
  iconSize: 'md',
  gap: 'md',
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
  const baseClasses = 'cursor-pointer font-medium text-sm rounded-md flex items-center justify-center'

  // Get semantic color classes from theme system
  let colorClasses = getButtonClasses(props.variant, props.intent)

  // Remove border classes if border="none"
  if (props.border === 'none') {
    colorClasses = colorClasses
      .replace(/\bborder\s+\S+/g, '')
      .replace(/\s+/g, ' ')
      .trim()
  }

  // Check if custom class contains padding/spacing classes
  const hasCustomSpacing = props.class && /(p-[0-9]|px-|py-|pt-|pb-|pl-|pr-)/.test(props.class)
  const hasCustomGap = props.class && /gap-/.test(props.class)

  // Gap size mapping
  const gapClasses = {
    sm: 'gap-1.5',
    md: 'gap-2',
    lg: 'gap-3',
  }

  // Spacing based on content (only if no custom spacing provided)
  let spacingClasses = ''
  if (!hasCustomSpacing) {
    if (props.iconOnly) {
      spacingClasses = 'p-2'
    } else if (props.icon) {
      spacingClasses = `px-4 py-2 ${hasCustomGap ? '' : gapClasses[props.gap]}`
    } else {
      spacingClasses = 'px-4 py-2'
    }
  }

  // Disabled state classes
  const disabledClasses = props.disabled
    ? 'opacity-50 cursor-not-allowed'
    : 'cursor-pointer transition-colors'

  return `${baseClasses} ${colorClasses} ${spacingClasses} ${disabledClasses} ${props.class || ''}`.trim()
})

const iconClasses = computed(() => {
  const sizeClasses = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  }
  return sizeClasses[props.iconSize]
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
