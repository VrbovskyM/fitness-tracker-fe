<template>
  <button :class="buttonClasses" :disabled="disabled" v-on="$attrs">
    <component v-if="icon && iconPosition === 'left'" :is="icon" :class-name="iconClasses" />
    <span v-if="$slots.default" :class="textClasses">
      <slot />
    </span>
    <component v-if="icon && iconPosition === 'right'" :is="icon" :class-name="iconClasses" />
  </button>
</template>

<script setup lang="ts">
import { computed, useAttrs } from 'vue'
import { useTheme, type ButtonColorVariant } from '@/composables/useTheme'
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

// Inherit all attributes (like class, @click, etc.) from parent
defineOptions({
  inheritAttrs: false,
})

const attrs = useAttrs()
const { getPrimaryButtonColors, getSecondaryButtonColors } = useTheme()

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

  // Merge with any additional classes passed from parent
  const additionalClasses = (attrs.class as string) || ''

  return `${baseClasses} ${colorClasses} ${spacingClasses} ${additionalClasses}`.trim()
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
