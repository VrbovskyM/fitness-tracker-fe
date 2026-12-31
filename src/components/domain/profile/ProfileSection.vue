<template>
  <details open class="group gradient-surface-br rounded-md border border-muted">
    <summary
      class="flex items-center gap-3 p-4 cursor-pointer list-none text-sm font-medium text-primary"
    >
      <span class="w-1.5 h-1.5 rounded-full bg-accent-secondary-stats"></span>
      {{ title }}
      <ChevronDownIcon
        class-name="ml-auto w-4 h-4 text-muted transition-transform duration-200 group-open:rotate-180"
      />
    </summary>
    <div class="px-4 pb-4">
      <slot />
    </div>
  </details>
</template>

<script setup lang="ts">
// ======================
// PROPS
// ======================
defineProps<{ title: string }>()
</script>
