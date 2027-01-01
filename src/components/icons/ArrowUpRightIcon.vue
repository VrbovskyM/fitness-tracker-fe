<template>
  <svg :class="className" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      stroke-linecap="round"
      stroke-linejoin="round"
      stroke-width="2"
      d="M5 19 19 5M6 5h13v13"
    />
  </svg>
</template>

<script setup lang="ts">
// ======================
// PROPS
// ======================
defineProps<{ className?: string }>()
</script>
