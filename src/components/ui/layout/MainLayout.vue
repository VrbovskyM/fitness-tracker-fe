<template>
  <div class="min-h-screen bg-gray-900" v-cloak>
    <!-- Dynamic Header -->
    <AppHeader
      :title="headerTitle"
      :subtitle="headerSubtitle"
      :show-back="showBackButton"
      @back="handleBack"
    />

    <!-- Main Content Area -->
    <main class="px-4 pb-16 max-w-2xl mx-auto no-scrollbar" :class="isIOS() ? 'pb-20' : ''">
      <router-view />
    </main>

    <!-- Bottom Navigation -->
    <BottomNavigator v-if="showBottomNav" :class="isIOS() ? 'pb-9' : ''" />

    <!-- Flash Messages -->
    <FlashMessage />
  </div>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { isIOS } from '@/utils/genericHelper.ts'
import AppHeader from '@/components/ui/layout/AppHeader.vue'
import BottomNavigator from '@/components/ui/layout/BottomNavigator.vue'
import FlashMessage from '@/components/ui/feedback/FlashMessage.vue'

// ======================
// COMPOSABLES & SERVICES
// ======================
const route = useRoute()
const router = useRouter()

// ======================
// CONSTANTS
// ======================
const DEFAULT_SHOW_BACK = true
const DEFAULT_SHOW_BOTTOM_NAV = true

// ======================
// COMPUTED
// ======================
const headerTitle = computed(() => route.meta.title || 'Fitness App')
const headerSubtitle = computed(() =>
  typeof route.meta.subtitle === 'string' ? route.meta.subtitle : '',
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
</script>
