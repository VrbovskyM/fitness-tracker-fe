<template>
  <svg
    :class="className"
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <circle cx="12" cy="12" r="10" stroke-dasharray="3.3 3" />
    <path d="M7 12l3.5 3.5L17 9" />
  </svg>
</template>

<script setup lang="ts">
// ======================
// TYPES & INTERFACES
// ======================
interface IProps {
  className?: string
}

// ======================
// PROPS
// ======================
withDefaults(defineProps<IProps>(), { className: 'w-4 h-4' })
</script>
