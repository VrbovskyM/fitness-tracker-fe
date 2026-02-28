<template>
  <div class="animate-pulse">
    <!-- Exercise Header -->
    <div class="flex gap-4 mb-2">
      <!-- Exercise Header Content -->
      <div class="flex min-w-0 gap-4 items-start flex-1">
        <!-- Exercise Image Skeleton -->
        <div class="w-12 h-12 bg-skeleton-elevated rounded-md flex-shrink-0"></div>

        <!-- Exercise Info Skeleton -->
        <div class="flex-1 h-12 min-w-0 relative">
          <!-- Gradient background skeleton -->
          <div class="absolute inset-0 rounded-md bg-skeleton-surface"></div>

          <div class="relative px-3 pt-1 space-y-1">
            <!-- Exercise name skeleton -->
            <div class="h-4 bg-skeleton-elevated rounded-md w-32"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Progress Tracks Skeleton -->
    <div class="mt-2">
      <div class="bg-main/20 rounded-md p-2 space-y-2">
        <!-- Progress Track Skeletons -->
        <div class="progress-track-skeleton">
          <div class="bg-skeleton-surface rounded-md p-2">
            <!-- Track header -->
            <div class="flex items-center gap-2 mb-1.5">
              <!-- Color dot -->
              <div class="w-1.5 h-1.5 bg-skeleton-muted rounded-full"></div>
              <!-- Track name -->
              <div class="h-3 bg-skeleton-elevated rounded-md w-16 flex-1"></div>
              <!-- Weight input area -->
              <div class="h-6 bg-skeleton-elevated rounded-md w-20"></div>
              <!-- Multiplication dot -->
              <div class="w-1 h-1 bg-skeleton-muted rounded-full"></div>
              <!-- Reps input area -->
              <div class="h-6 bg-skeleton-elevated rounded-md w-16"></div>
              <!-- Action button -->
              <div class="h-6 w-8 bg-skeleton-elevated rounded"></div>
            </div>

            <!-- Notes area skeleton -->
            <div class="h-6 bg-skeleton-surface rounded-md w-full mb-1.5"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// No props needed for skeleton
</script>

<style scoped>
.progress-track-skeleton {
  /* Additional styling if needed */
}
</style>
