<template>
  <textarea
    :id="id"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :rows="rows"
    :class="textareaClasses"
    :value="modelValue"
    @input="$emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
    @focus="$emit('focus', $event)"
    @blur="$emit('blur', $event)"
  ></textarea>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { computed } from 'vue'

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  id?: string
  modelValue?: string
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  error?: boolean
  rows?: number
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'outline' | 'ghost'
  background?: 'surface' | 'main' | 'main-50' | 'hover' | 'subtle'
  borderStyle?: 'full' | 'bottom' | 'none'
  resize?: 'none' | 'vertical' | 'horizontal' | 'both'
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  rows: 3,
  size: 'md',
  variant: 'default',
  background: 'surface',
  borderStyle: 'full',
  resize: 'vertical',
})

// ======================
// EMITS
// ======================
defineEmits<{
  'update:modelValue': [value: string]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}>()

// ======================
// COMPUTED
// ======================
const textareaClasses = computed(() => {
  const baseClasses =
    'transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent'

  const backgroundClasses = {
    surface: 'bg-surface',
    main: 'bg-main',
    'main-50': 'bg-main-50',
    hover: 'bg-hover',
    subtle: 'bg-main/30',
  }

  /* Border color automatically selected based on background:
     - surface  → border-default (gray-600)
     - main     → border-subtle (gray-600/50)
     - main-50  → border-muted (gray-900/30) - for inputs on cards
     - hover    → border-muted (gray-900/30) - for inputs on cards
     - subtle   → border-default (gray-600)
  */
  const fullBorderClasses = {
    surface: 'border border-default',
    main: 'border border-subtle',
    'main-50': 'border border-muted',
    hover: 'border border-muted',
    subtle: 'border border-default',
  }

  const bottomBorderClasses = {
    surface: 'border-b border-default',
    main: 'border-b border-subtle',
    'main-50': 'border-b border-muted',
    hover: 'border-b border-muted',
    subtle: 'border-b border-default',
  }

  const noBorderClasses = {
    surface: 'border-0',
    main: 'border-0',
    'main-50': 'border-0',
    hover: 'border-0',
    subtle: 'border-0',
  }

  const borderClasses =
    props.borderStyle === 'bottom'
      ? bottomBorderClasses
      : props.borderStyle === 'none'
        ? noBorderClasses
        : fullBorderClasses

  const borderRadiusClasses =
    props.borderStyle === 'bottom' || props.borderStyle === 'none' ? 'rounded-none' : 'rounded-lg'

  const sizeClasses = {
    sm: `px-2 py-1 text-sm ${borderRadiusClasses}`,
    md: `px-3 py-2 text-sm ${borderRadiusClasses}`,
    lg: `px-4 py-3 text-filters ${borderRadiusClasses}`,
  }

  const variantClasses = {
    default: `${backgroundClasses[props.background]} ${borderClasses[props.background]} text-primary`,
    outline: `bg-transparent ${borderClasses[props.background]} text-primary`,
    ghost:
      props.borderStyle === 'bottom'
        ? 'bg-transparent border-0 border-b border-subtle text-primary'
        : props.borderStyle === 'none'
          ? 'bg-transparent border-0 text-primary'
          : 'bg-transparent border-0 text-primary',
  }

  const resizeClasses = {
    none: 'resize-none',
    vertical: 'resize-y',
    horizontal: 'resize-x',
    both: 'resize',
  }

  const errorClasses = props.error ? 'border-danger focus:ring-danger' : ''
  const disabledClasses = props.disabled ? 'opacity-50 cursor-not-allowed' : ''

  return [
    baseClasses,
    sizeClasses[props.size],
    variantClasses[props.variant],
    resizeClasses[props.resize],
    errorClasses,
    disabledClasses,
  ].join(' ')
})
</script>
