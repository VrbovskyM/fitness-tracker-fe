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
import { computed } from 'vue'
import { useTheme, type ButtonColorVariant } from '@/composables/useTheme.ts'
import type { Component } from 'vue'

interface Props {
  variant?: 'primary' | 'secondary'
  color?: ButtonColorVariant
  disabled?: boolean
  icon?: Component
  iconPosition?: 'left' | 'right'
  iconOnly?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  color: 'blue',
  disabled: false,
  iconPosition: 'left',
  iconOnly: false,
})

// Define emits
const emit = defineEmits<{
  click: [event: Event]
}>()


const { getPrimaryButtonColors, getSecondaryButtonColors } = useTheme()

// Handle click events explicitly
const handleClick = (event: Event) => {
  if (props.disabled) return
  // Emit the click event to parent
  emit('click', event)
}

const buttonClasses = computed(() => {
  const baseClasses = 'font-medium rounded-lg transition-colors flex items-center justify-center'

  let colorClasses = ''
  if (props.variant === 'primary') {
    colorClasses = getPrimaryButtonColors(props.color)
  } else {
    colorClasses = getSecondaryButtonColors(props.color)
  }

  // Add spacing classes based on content
  let spacingClasses = ''
  if (props.iconOnly) {
    spacingClasses = 'p-2' // Square button for icon-only
  } else if (props.icon) {
    spacingClasses = 'px-4 py-2 gap-2' // Button with icon and text
  } else {
    spacingClasses = 'px-4 py-2' // Text-only button
  }

  return `${baseClasses} ${colorClasses} ${spacingClasses}`.trim()
})

const iconClasses = computed(() => {
  if (props.iconOnly) {
    return 'w-5 h-5'
  }
  return 'w-4 h-4'
})

const textClasses = computed(() => {
  if (props.iconOnly) {
    return 'sr-only' // Hide text for icon-only buttons (accessibility)
  }
  return ''
})

</script>
