<!-- Reusable Reorder Header Component -->
<template>
  <div
    v-if="isReorderActive"
    class="mb-4 p-4 bg-accent-muted border border-accent-subtle rounded-lg"
  >
    <div class="flex items-center justify-between">
      <div>
        <div class="flex items-center gap-2 text-accent mb-1">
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
        <p class="text-accent-stats text-sm">Drag and drop to reorder items</p>
      </div>
      <AppButton variant="primary" intent="default" @click="emit('update:isReorderActive', false)">
        Done
      </AppButton>
    </div>
  </div>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import AppButton from '@/components/ui/base/AppButton.vue'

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
