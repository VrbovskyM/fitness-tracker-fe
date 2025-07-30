<template>
    <header
        class="bg-gray-950/90 backdrop-blur-md text-white border-b border-gray-600/30 sticky top-0 z-50 transition-all duration-300"
        :class="{ 'shadow-xl shadow-black/20': isScrolled }">
        <div class="px-5 transition-all duration-300" :class="isScrolled ? 'pt-4 pb-4' : 'pt-8 pb-6'">
            <!-- Content with modern card-like design -->
            <div class="flex items-center gap-4">
                <!-- Back button with modern styling -->
                <button v-if="showBack" @click="handleBack"
                    class="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-800/60 rounded-xl transition-all duration-200 flex-shrink-0 border border-gray-700/30 hover:border-gray-600/50">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
                    </svg>
                </button>

                <!-- Title and subtitle with modern spacing -->
                <div class="space-y-1.5 min-w-0 flex-1">
                    <h1 class="font-bold tracking-tight transition-all duration-300 text-white"
                        :class="isScrolled ? 'text-xl' : 'text-2xl'">{{ title }}</h1>
                    <p v-if="subtitle && !isScrolled"
                        class="text-gray-400 font-medium opacity-100 transition-all duration-300"
                        :class="isScrolled ? 'text-sm' : 'text-base'">{{ subtitle }}
                    </p>
                </div>

                <!-- Optional action area for future use -->
                <div class="flex items-center gap-2">
                    <slot name="actions"></slot>
                </div>
            </div>
        </div>

        <!-- Modern bottom accent line -->
        <div class="h-px bg-gradient-to-r from-transparent via-gray-600/50 to-transparent"></div>
    </header>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

interface Props {
    title: string
    subtitle?: string
    showBack?: boolean
}

defineProps<Props>()

defineSlots<{
    actions(): any
}>()

const router = useRouter()

const handleBack = () => {
    if (window.history.length > 1) {
        router.go(-1) // Go back in history
    } else {
        router.push('/') // Fallback to home if no history
    }
}

const isScrolled = ref(false)
let scrollTimeout: number | null = null

const handleScroll = () => {
    // Clear previous timeout to debounce
    if (scrollTimeout) {
        clearTimeout(scrollTimeout)
    }

    // Add small threshold to prevent twitching on very slow scrolls
    const scrollY = window.scrollY
    const threshold = 5

    scrollTimeout = setTimeout(() => {
        isScrolled.value = scrollY > threshold
    }, 10) // Small delay to smooth out rapid scroll events
}

onMounted(() => {
    window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
    window.removeEventListener('scroll', handleScroll)
    // Clean up timeout on unmount
    if (scrollTimeout) {
        clearTimeout(scrollTimeout)
    }
})
</script>