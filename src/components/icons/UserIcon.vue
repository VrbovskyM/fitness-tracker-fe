<template>
  <svg
    :class="className"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    viewBox="0 0 24 24"
  >
    <circle cx="12" cy="8.5" r="4" />
    <path d="M8 14c0-2.5 1.79-4 4-4s4 1.5 4 4v6H8v-6z" />
  </svg>
</template>

<script setup lang="ts">
interface Props {
  className?: string
}

withDefaults(defineProps<Props>(), {
  className: 'w-8 h-8',
})
</script>
