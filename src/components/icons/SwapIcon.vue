<template>
  <svg :class="className" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
    <path
      d="M3 7h17l-4-4M21 17H4l4 4"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
</template>

<script setup lang="ts">
// ======================
// PROPS
// ======================
withDefaults(defineProps<{ className?: string }>(), { className: 'size-5' })
</script>
