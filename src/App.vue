<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { RouterView } from 'vue-router'
import { useModalStore } from '@/stores/modalStore'
import { useAnnouncements } from '@/composables/domain/useAnnouncements'
import WhatsNewModal from '@/components/domain/announcements/WhatsNewModal.vue'

// ======================
// COMPOSABLES & SERVICES
// ======================
const modalStore = useModalStore()
const { loadUnacknowledged, hasUnacknowledged } = useAnnouncements()

// ======================
// LIFECYCLE HOOKS
// ======================
onMounted(async () => {
  await loadUnacknowledged()
  if (hasUnacknowledged.value) {
    modalStore.open('whats-new')
  }
})
</script>

<template>
  <RouterView />
  <WhatsNewModal />
</template>
