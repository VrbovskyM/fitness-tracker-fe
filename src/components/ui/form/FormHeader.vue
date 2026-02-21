<template>
  <div class="text-center">
    <h2 class="text-xl font-semibold text-white mb-2">
      {{ props.title }}
    </h2>
    <p class="text-gray-400 text-sm">
      {{ props.subtitle }}
    </p>
  </div>
</template>

<script setup lang="ts">
// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  title?: string
  subtitle?: string
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  title: '',
  subtitle: '',
})
</script>
