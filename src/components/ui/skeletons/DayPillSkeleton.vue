<template>
  <div
    class="flex-shrink-0 px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-500 whitespace-nowrap bg-skeleton-surface animate-pulse flex items-center"
  >
    <!-- Day name skeleton -->
    <div class="h-4 bg-skeleton-elevated rounded-md w-10"></div>

    <!-- Exercise count badge skeleton -->
    <div class="ml-2 px-1.5 py-0.5 rounded-ful">
      <div class="h-3 bg-skeleton-muted rounded-md w-3"></div>
    </div>
  </div>
</template>

<script setup lang="ts">
// No props needed for skeleton
</script>
