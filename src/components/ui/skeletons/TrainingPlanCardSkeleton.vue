<template>
  <div class="bg-skeleton-surface backdrop-blur-sm rounded-md p-2 mb-1.5 animate-pulse h-25">
    <div class="flex flex-col justify-between h-full">
      <!-- Training Plan Name Skeleton -->
      <div class="flex items-center gap-1.5 mb-1 ml-3.5 mt-2">
        <div class="h-5 bg-skeleton-elevated rounded-md w-40"></div>
      </div>
      <!-- Stats Row Skeleton -->
      <div class="flex items-center gap-4 ml-3.5 mb-2">
        <!-- Days Count Skeleton -->
        <div class="flex items-center gap-1">
          <div class="w-1 h-1 bg-skeleton-muted rounded-full"></div>
          <div class="h-4 bg-skeleton-elevated rounded-md w-4"></div>
        </div>
        <!-- Exercises Count Skeleton -->
        <div class="flex items-center gap-1">
          <div class="w-1 h-1 bg-skeleton-muted rounded-full"></div>
          <div class="h-4 bg-skeleton-elevated rounded-md w-4"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// No props needed for skeleton
</script>
