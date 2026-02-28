<template>
  <button
    type="button"
    role="switch"
    :aria-checked="modelValue"
    :class="toggleClasses"
    :disabled="disabled"
    @click="toggle"
  >
    <span :class="thumbClasses" />
  </button>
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
  modelValue: boolean
  disabled?: boolean
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  disabled: false,
})

// ======================
// EMITS
// ======================
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

// ======================
// COMPUTED
// ======================
const toggleClasses = computed(() => {
  const baseClasses = 'relative inline-flex h-5 w-9 items-center rounded-full transition-colors'

  if (props.disabled) {
    return `${baseClasses} bg-elevated cursor-not-allowed opacity-50`
  }

  return props.modelValue
    ? `${baseClasses} bg-accent-secondary cursor-pointer`
    : `${baseClasses} bg-elevated cursor-pointer`
})

const thumbClasses = computed(() => {
  const baseClasses =
    'inline-block h-3 w-3 transform rounded-full bg-on-accent transition-transform'

  return props.modelValue ? `${baseClasses} translate-x-5` : `${baseClasses} translate-x-1`
})

// ======================
// METHODS
// ======================
const toggle = () => {
  if (!props.disabled) {
    emit('update:modelValue', !props.modelValue)
  }
}
</script>
