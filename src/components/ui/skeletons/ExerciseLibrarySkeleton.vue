<template>
  <div class="space-y-2">
    <div
      v-for="n in skeletonCount"
      :key="n"
      class="animate-pulse bg-gradient-to-br from-gray-800/60 to-gray-800/30 backdrop-blur-sm rounded-md border border-gray-700/30"
    >
      <div class="flex items-center gap-3 p-2">
        <!-- Exercise Image Skeleton -->
        <div class="w-12 h-12 bg-gray-700/30 rounded-lg flex-shrink-0"></div>

        <!-- Exercise Info Skeleton -->
        <div class="flex-1 min-w-0">
          <!-- Header with name and badge -->
          <div class="flex items-center gap-2 mb-3">
            <!-- Exercise name skeleton -->
            <div class="h-4 bg-gray-700/30 rounded-md w-28 flex-shrink-0"></div>

            <!-- Status badge skeleton -->
            <div class="h-4 bg-green-600/20 rounded-full w-12 flex-shrink-0"></div>
          </div>

          <!-- Training Plan Info Skeleton -->
          <div class="mb-4">
            <div class="flex items-center gap-1">
              <!-- Plan name skeleton -->
              <div class="h-3 bg-blue-300/20 rounded-md w-16"></div>
              <!-- Arrow skeleton -->
              <svg
                class="w-2.5 h-2.5 text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="3"
                  d="M9 5l7 7-7 7"
                ></path>
              </svg>
              <!-- Day name skeleton -->
              <div class="h-3 bg-gray-300/20 rounded-md w-20"></div>
            </div>
          </div>

          <!-- Progress Stats Skeleton -->
          <div class="flex items-center gap-4">
            <!-- Sets info skeleton -->
            <div class="flex items-center gap-1">
              <!-- Icon skeleton -->
              <div class="w-3 h-3 bg-gray-400/30 rounded-sm"></div>
              <!-- Text skeleton -->
              <div class="h-3 bg-gray-400/30 rounded-md w-12"></div>
            </div>

            <!-- Last update skeleton -->
            <div class="flex items-center gap-1">
              <!-- Icon skeleton -->
              <div class="w-3 h-3 bg-gray-400/30 rounded-full"></div>
              <!-- Text skeleton -->
              <div class="h-3 bg-gray-400/30 rounded-md w-20"></div>
            </div>
          </div>
        </div>

        <!-- Action Arrow Skeleton -->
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
