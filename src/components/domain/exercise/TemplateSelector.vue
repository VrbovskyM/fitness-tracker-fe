<template>
  <div
    class="flex min-w-0 gap-4 items-center cursor-pointer rounded-lg transition-all duration-200 hover:bg-gray-800/30 border-2 border-dashed border-gray-600 hover:border-gray-500 p-2"
    @click="emit('open-template-selection')"
  >
    <!-- Icon Area -->
    <div class="w-12 h-12 bg-gray-700/50 rounded-lg flex items-center justify-center flex-shrink-0 border-2 border-dashed border-gray-600">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        class="h-6 w-6 text-gray-400"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M12 4v16m8-8H4"
        />
      </svg>
    </div>

    <!-- Content Area -->
    <div class="flex-1 min-w-0">
      <h3 class="text-sm font-semibold text-gray-300 mb-1">
        Select Exercise Template
      </h3>
      <p class="text-xs text-gray-500">
        Tap to browse and filter exercises
      </p>
    </div>

    <!-- Browse Icon -->
    <div class="flex-shrink-0">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        class="h-5 w-5 text-gray-500"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="m9 5 7 7-7 7"
        />
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
const emit = defineEmits<{
    'open-template-selection': [void]
}>();
</script>