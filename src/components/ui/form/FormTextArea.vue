<template>
  <textarea
    :id="id"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :class="[textareaClasses, props.class]"
    :value="modelValue"
    @input="$emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
    @focus="$emit('focus', $event)"
    @blur="$emit('blur', $event)"
    :rows="rows"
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
  modelValue?: string
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  error?: boolean
  rows?: string
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'outline' | 'ghost'
  class?: string
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  variant: 'default',
  rows: '3',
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
    'transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none'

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

  const errorClasses = props.error ? 'border-red-500 focus:ring-red-500' : ''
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
