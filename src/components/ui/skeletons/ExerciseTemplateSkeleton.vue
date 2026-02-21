<template>
  <div class="space-y-2">
    <div
      v-for="n in 5"
      :key="n"
      class="animate-pulse bg-gradient-to-br from-gray-800/60 to-gray-800/30 backdrop-blur-sm rounded-md p-2 border border-gray-700/30"
    >
      <div class="flex items-center gap-3">
        <!-- Exercise Image Skeleton -->
        <div class="w-12 h-12 bg-gray-700/30 rounded-lg flex-shrink-0"></div>

        <!-- Exercise Info Skeleton -->
        <div class="flex-1 min-w-0">
          <!-- Exercise name skeleton -->
          <div class="h-4 bg-gray-700/30 rounded-md w-32 mb-1"></div>

          <!-- Target Muscles Pills Skeleton -->
          <div class="flex flex-wrap gap-1 mb-1">
            <!-- Secondary muscle pills -->
            <div class="h-4 bg-gray-500/20 border border-gray-500/30 rounded-full w-8"></div>
            <div class="h-4 bg-gray-500/20 border border-gray-500/30 rounded-full w-8"></div>
          </div>
        </div>

        <!-- Action Button Skeleton -->
        <svg class="w-5 h-5 text-gray-500" fill="currentColor" viewBox="0 0 24 24">
          <path
            d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"
          />
        </svg>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  skeletonCount?: number
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  skeletonCount: 5,
})
</script>

<style scoped>
/* Additional skeleton-specific animations if needed */
.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}
</style>
