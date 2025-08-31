<template>
  <div
    class="bg-gray-800/20 backdrop-blur-sm rounded-md p-2 mb-1.5 border border-gray-700/20 animate-pulse"
  >
    <!-- Main Content Row -->
    <div class="flex items-center gap-2.5 mb-1.5">
      <!-- Content -->
      <div class="flex-1 min-w-0">
        <div class="flex flex-col ml-3.5">
          <!-- Training Plan Name Skeleton -->
          <div class="flex items-center gap-1.5 mb-1">
            <div class="h-5 bg-gray-700/30 rounded-md w-40"></div>
          </div>
        </div>

        <!-- Stats Row Skeleton -->
        <div class="flex items-center gap-4 mt-2 ml-3.5">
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
  </div>
</template>

<script setup lang="ts">
// No props needed for skeleton
</script>
