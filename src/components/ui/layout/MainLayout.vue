<template>
    <div class="min-h-screen bg-gray-900 " v-cloak>
        <!-- Dynamic Header -->
        <AppHeader :title="headerTitle" :subtitle="headerSubtitle" :show-back="showBackButton" @back="handleBack" />

        <!-- Main Content Area with bottom padding for nav -->
        <main class="px-4 pb-16 max-w-2xl mx-auto no-scrollbar">
            <router-view />
        </main>

        <!-- Bottom Navigation -->
        <BottomNavigator />

        <!-- Flash Messages -->
        <FlashMessage />
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppHeader from '@/components/ui/layout/AppHeader.vue'
import BottomNavigator from '@/components/ui/layout/BottomNavigator.vue'
import FlashMessage from '@/components/ui/feedback/FlashMessage.vue'

const route = useRoute()
const router = useRouter()

// Computed properties based on current route
const headerTitle = computed(() => {
    return route.meta.title || 'Fitness App'
})

const headerSubtitle = computed(() => {
    return route.meta.subtitle || ''
})

const showBackButton = computed(() => {
    return route.meta.showBack || false
})

const showBottomNav = computed(() => {
    return route.meta.showBottomNav !== false // Show by default unless explicitly false
})

const currentTab = computed(() => {
    // Map route names to tab names
    const tabMap: Record<string, string> = {
        'Home': 'home',
        'Workouts': 'workouts',
        'Progress': 'progress',
        'Settings': 'settings'
    }
    return tabMap[route.name as string] || 'home'
})

// Handle back button
const handleBack = () => {
    if (window.history.length > 1) {
        router.go(-1) // Go back in history
    } else {
        router.push('/') // Fallback to home
    }
}

</script>
