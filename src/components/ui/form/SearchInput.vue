<template>
  <div class="relative">
    <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
      <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
        />
      </svg>
    </div>

    <input
      :id="id"
      type="search"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      :class="inputClasses"
      :value="modelValue"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      @focus="$emit('focus', $event)"
      @blur="$emit('blur', $event)"
      @keydown.enter="$emit('search', modelValue)"
    />

    <!-- Clear button -->
    <button
      v-if="modelValue && clearable"
      type="button"
      class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-300"
      @click="($emit('update:modelValue', ''), $emit('clear'))"
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M6 18L18 6M6 6l12 12"
        />
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  id?: string
  modelValue?: string
  placeholder?: string
  disabled?: boolean
  required?: boolean
  error?: boolean
  clearable?: boolean
  size?: 'sm' | 'md' | 'lg'
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Search...',
  clearable: true,
  size: 'md',
})

defineEmits<{
  'update:modelValue': [value: string]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
  search: [query: string]
  clear: []
}>()

const inputClasses = computed(() => {
  const baseClasses =
    'w-full pl-10 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-700 border border-gray-600 text-white'

  const sizeClasses = {
    sm: 'pr-8 py-1 text-sm rounded',
    md: 'pr-10 py-2 text-sm rounded-lg',
    lg: 'pr-12 py-3 text-filters rounded-lg',
  }

  const errorClasses = props.error ? 'border-red-500 focus:ring-red-500' : ''
  const disabledClasses = props.disabled ? 'opacity-50 cursor-not-allowed' : ''

  return [baseClasses, sizeClasses[props.size], errorClasses, disabledClasses].join(' ')
})
</script>
