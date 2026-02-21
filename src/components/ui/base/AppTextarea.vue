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
  resize?: 'none' | 'vertical' | 'horizontal' | 'both'
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  rows: 3,
  size: 'md',
  variant: 'default',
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
    'transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'

  const sizeClasses = {
    sm: 'px-2 py-1 text-sm rounded',
    md: 'px-3 py-2 text-sm rounded-lg',
    lg: 'px-4 py-3 text-filters rounded-lg',
  }

  const variantClasses = {
    default: 'bg-gray-700 border border-gray-600 text-white',
    outline: 'bg-transparent border border-gray-600 text-white',
    ghost: 'bg-transparent border-0 text-white',
  }

  const resizeClasses = {
    none: 'resize-none',
    vertical: 'resize-y',
    horizontal: 'resize-x',
    both: 'resize',
  }

  const errorClasses = props.error ? 'border-red-500 focus:ring-red-500' : ''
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
