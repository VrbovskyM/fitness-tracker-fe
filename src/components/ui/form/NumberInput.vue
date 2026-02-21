<template>
  <div class="relative inline-flex items-center">
    <button
      type="button"
      :disabled="disabled || modelValue <= min"
      class="p-1 text-gray-400 hover:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
      @click="decrement"
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4" />
      </svg>
    </button>

    <input
      :id="id"
      type="number"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      :min="min"
      :max="max"
      :step="step"
      :class="inputClasses"
      :value="modelValue"
      @input="handleInput"
      @focus="$emit('focus', $event)"
      @blur="$emit('blur', $event)"
    />

    <button
      type="button"
      :disabled="disabled || (max !== undefined && modelValue >= max)"
      class="p-1 text-gray-400 hover:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
      @click="increment"
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M12 6v6m0 0v6m0-6h6m-6 0H6"
        />
      </svg>
    </button>
  </div>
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
  modelValue?: number
  placeholder?: string
  disabled?: boolean
  required?: boolean
  error?: boolean
  min?: number
  max?: number
  step?: number
  size?: 'sm' | 'md' | 'lg'
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  modelValue: 0,
  step: 1,
  min: 0,
  size: 'md',
})

// ======================
// EMITS
// ======================
const emit = defineEmits<{
  'update:modelValue': [value: number]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}>()

// ======================
// COMPUTED
// ======================
const inputClasses = computed(() => {
  const baseClasses =
    'text-center border-0 bg-transparent text-white focus:outline-none focus:ring-0'

  const sizeClasses = {
    sm: 'w-12 px-1 py-1 text-sm',
    md: 'w-16 px-2 py-1 text-sm',
    lg: 'w-20 px-3 py-2 text-filters',
  }

  const errorClasses = props.error ? 'text-red-400' : ''
  const disabledClasses = props.disabled ? 'opacity-50 cursor-not-allowed' : ''

  return [baseClasses, sizeClasses[props.size], errorClasses, disabledClasses].join(' ')
})

// ======================
// METHODS
// ======================
const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  const value = parseFloat(target.value) || 0
  emit('update:modelValue', value)
}

const increment = () => {
  const newValue = props.modelValue + props.step
  if (props.max === undefined || newValue <= props.max) {
    emit('update:modelValue', newValue)
  }
}

const decrement = () => {
  const newValue = props.modelValue - props.step
  if (newValue >= props.min) {
    emit('update:modelValue', newValue)
  }
}
</script>
