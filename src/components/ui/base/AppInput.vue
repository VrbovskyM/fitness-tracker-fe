<template>
  <input
    :id="id"
    :type="type"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :class="[inputClasses, props.class]"
    :value="modelValue"
    @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    @focus="$emit('focus', $event)"
    @blur="$emit('blur', $event)"
  />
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
  type?:
    | 'text'
    | 'email'
    | 'password'
    | 'number'
    | 'tel'
    | 'url'
    | 'search'
    | 'file'
    | 'datetime-local'
  modelValue?: string | number
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  error?: boolean
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'outline' | 'ghost'
  background?: 'surface' | 'main'
  borderStyle?: 'full' | 'bottom' | 'none'
  class?: string
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  size: 'md',
  variant: 'default',
  background: 'surface',
  borderStyle: 'full',
})

// ======================
// EMITS
// ======================
defineEmits<{
  'update:modelValue': [value: string | number]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}>()

// ======================
// COMPUTED
// ======================
const inputClasses = computed(() => {
  const baseClasses =
    'transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent'

  const backgroundClasses = {
    surface: 'bg-surface',
    main: 'bg-main',
  }

  const fullBorderClasses = {
    surface: 'border-default',
    main: 'border-subtle',
  }

  const bottomBorderClasses = {
    surface: 'border-b border-default',
    main: 'border-b border-subtle',
  }

  const noBorderClasses = {
    surface: 'border-0',
    main: 'border-0',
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

  const errorClasses = props.error ? 'border-danger focus:ring-danger' : ''
  const disabledClasses = props.disabled ? 'opacity-50 cursor-not-allowed' : ''

  return [
    baseClasses,
    sizeClasses[props.size],
    variantClasses[props.variant],
    errorClasses,
    disabledClasses,
  ].join(' ')
})
</script>
