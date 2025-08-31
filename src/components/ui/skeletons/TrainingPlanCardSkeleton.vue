<template>
  <div
    class="bg-gray-800/20 backdrop-blur-sm rounded-md p-2 mb-1.5 border border-gray-700/20 animate-pulse h-25"
  >
    <div class="flex flex-col justify-between h-full">
      <!-- Training Plan Name Skeleton -->
      <div class="flex items-center gap-1.5 mb-1 ml-3.5 mt-2">
        <div class="h-5 bg-gray-700/30 rounded-md w-40"></div>
      </div>
      <!-- Stats Row Skeleton -->
      <div class="flex items-center gap-4 ml-3.5 mb-2">
        <!-- Days Count Skeleton -->
        <div class="flex items-center gap-1">
          <div class="w-1 h-1 bg-gray-600/40 rounded-full"></div>
          <div class="h-4 bg-gray-700/30 rounded-md w-4"></div>
        </div>
        <!-- Exercises Count Skeleton -->
        <div class="flex items-center gap-1">
          <div class="w-1 h-1 bg-gray-600/40 rounded-full"></div>
          <div class="h-4 bg-gray-700/30 rounded-md w-4"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// No props needed for skeleton
</script>
