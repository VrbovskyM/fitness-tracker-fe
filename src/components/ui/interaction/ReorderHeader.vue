<!-- Reusable Reorder Header Component -->
<template>
  <div v-if="isReorderActive" class="mb-4 p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg">
    <div class="flex items-center justify-between">
      <div>
        <div class="flex items-center gap-2 text-blue-400 mb-1">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
            />
          </svg>
          <span class="font-medium">Reorder Mode Active</span>
        </div>
        <p class="text-blue-300/70 text-sm">Drag and drop to reorder items</p>
      </div>
      <button
        type="button"
        @click="emit('update:isReorderActive', false)"
        class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
      >
        Done
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  isReorderActive: boolean
}

// ======================
// PROPS
// ======================
withDefaults(defineProps<Props>(), {
  isReorderActive: false,
})

// ======================
// EMITS
// ======================
const emit = defineEmits<{
  'update:isReorderActive': [value: boolean]
}>()
</script>
