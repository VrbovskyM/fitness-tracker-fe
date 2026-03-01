<template>
  <Modal modal-id="whats-new" modal-class="w-full max-w-lg mx-4">
    <div class="space-y-6">
      <div class="space-y-1">
        <h2 class="text-xl font-bold text-primary">What's New</h2>
        <p class="text-sm text-muted">Here's what we've been working on.</p>
      </div>

      <div v-for="(announcement, index) in unacknowledged" :key="announcement.id">
        <div v-if="index > 0" class="border-t border-default my-6" />

        <div class="space-y-4">
          <div class="flex items-center gap-2">
            <span
              class="text-xs font-semibold px-2 py-0.5 rounded-full bg-accent-subtle text-accent"
            >
              v{{ announcement.version }}
            </span>
            <span class="text-xs text-muted">{{ announcement.date }}</span>
          </div>

          <h3 class="text-base font-semibold text-primary">{{ announcement.title }}</h3>

          <div class="announcement-content text-secondary" v-html="announcement.content" />
        </div>
      </div>
    </div>
  </Modal>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import type { Announcement } from '@/types'
import { useModalStore } from '@/stores/modalStore'

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  unacknowledged: Announcement[]
  acknowledgeAll: () => Promise<void>
}

// ======================
// PROPS
// ======================
const props = defineProps<Props>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const modalStore = useModalStore()

// ======================
// COMPUTED
// ======================
const isOpen = computed(() => modalStore.isOpen('whats-new'))

// ======================
// WATCHERS
// ======================
watch(isOpen, (newVal, oldVal) => {
  if (oldVal === true && newVal === false) {
    props.acknowledgeAll()
  }
})
</script>

<style scoped>
.announcement-content :deep(h1) {
  font-size: 1.125rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.announcement-content :deep(h2) {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.announcement-content :deep(p) {
  font-size: 0.875rem;
  line-height: 1.6;
  margin-bottom: 0.75rem;
}

.announcement-content :deep(ul) {
  list-style: disc;
  padding-left: 1.25rem;
  font-size: 0.875rem;
  line-height: 1.6;
}

.announcement-content :deep(li) {
  margin-bottom: 0.25rem;
}
</style>
