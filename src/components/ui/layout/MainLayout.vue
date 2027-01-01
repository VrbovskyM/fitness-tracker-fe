<template>
  <div class="bg-main" :class="isProfile ? 'flex flex-col min-h-dvh' : 'min-h-screen'" v-cloak>
    <!-- Dynamic Header -->
    <AppHeader
      :title="headerTitle"
      :subtitle="headerSubtitle"
      :show-back="showBackButton"
      @back="handleBack"
    />

    <!-- Main Content Area -->
    <main
      class="px-4 pb-16 max-w-2xl mx-auto no-scrollbar"
      :class="{
        'pb-20': isIOS(),
        'flex flex-col grow w-full': isProfile,
        '[overflow-anchor:none]': route.name === 'TrainingPlanDetail',
      }"
    >
      <router-view />
    </main>

    <!-- Bottom Navigation -->
    <BottomNavigator v-if="showBottomNav" :class="isIOS() ? 'pb-9' : ''" />

    <!-- Flash Messages -->
    <FlashMessage />

    <!-- What's New Modal -->
    <WhatsNewModal :unacknowledged="unacknowledged" :acknowledge-all="acknowledgeAll" />
  </div>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { isIOS } from '@/utils/genericHelper.ts'
import AppHeader from '@/components/ui/layout/AppHeader.vue'
import BottomNavigator from '@/components/ui/layout/BottomNavigator.vue'
import FlashMessage from '@/components/ui/feedback/FlashMessage.vue'
import WhatsNewModal from '@/components/domain/announcements/WhatsNewModal.vue'
import { useModalStore } from '@/stores/modalStore'
import { usePageHeaderStore } from '@/stores/pageHeaderStore'

// ======================
// COMPOSABLES & SERVICES
// ======================
const route = useRoute()
const router = useRouter()
const modalStore = useModalStore()
const pageHeaderStore = usePageHeaderStore()
const { unacknowledged, loadUnacknowledged, hasUnacknowledged, acknowledgeAll } = useAnnouncements()

// ======================
// CONSTANTS
// ======================
const DEFAULT_SHOW_BACK = true
const DEFAULT_SHOW_BOTTOM_NAV = true

// ======================
// COMPUTED
// ======================
const isProfile = computed(() => route.name === 'Profile')
const headerTitle = computed(
  (): string => pageHeaderStore.title ?? (route.meta.title as string | undefined) ?? 'Fitness App',
)
const headerSubtitle = computed((): string =>
  pageHeaderStore.subtitle !== null
    ? (pageHeaderStore.subtitle ?? '')
    : typeof route.meta.subtitle === 'string'
      ? route.meta.subtitle
      : '',
)
const showBackButton = computed(() => route.meta.showBack ?? DEFAULT_SHOW_BACK)
const showBottomNav = computed(() => route.meta.showBottomNav ?? DEFAULT_SHOW_BOTTOM_NAV)

// ======================
// METHODS
// ======================
const handleBack = () => {
  if (window.history.length > 1) {
    router.go(-1)
  } else {
    router.push('/')
  }
}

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
