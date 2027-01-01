<template>
  <svg :class="className" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
    <path
      d="M15 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10l-6 6Zm0 0v-6h6M7 8h10M7 12h5"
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
