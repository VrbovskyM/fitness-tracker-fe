<template>
  <header
    class="bg-gradient-to-br from-gray-800/60 to-gray-800/30 backdrop-blur-md text-white border-b border-gray-700/30 sticky top-0 z-20 transition-all duration-300"
    :class="[{ 'shadow-lg shadow-black/30': isScrolled }, isScrolled ? 'mb-2' : 'mb-4']"
  >
    <div class="px-4 transition-all duration-300" :class="isScrolled ? 'py-3' : 'py-4'">
      <!-- Content with compact design -->
      <div class="flex items-center gap-3">
        <!-- Back button -->
        <button
          v-if="showBack"
          @click="handleBack"
          class="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-700/50 rounded-lg transition-all duration-200 flex-shrink-0 border border-gray-600/30 hover:border-gray-500/50"
        >
          <BackIcon class="w-4 h-4" />
        </button>

        <!-- Title section -->
        <div class="min-w-0 flex-1">
          <!-- Title -->
          <div class="flex items-center gap-2">
            <h1
              class="font-semibold tracking-tight ml-3.5  transition-all duration-300 text-white truncate"
              :class="isScrolled ? 'text-base' : 'text-lg'"
            >
              {{ title }}
            </h1>
          </div>
          
          <!-- Subtitle -->
          <p
            v-if="subtitle && !isScrolled"
            class="text-gray-400 text-sm mt-0.5 ml-3.5 truncate transition-all duration-300"
          >
            {{ subtitle }}
          </p>
        </div>

        <!-- Action area -->
        <div class="flex items-center gap-2 flex-shrink-0">
          <slot name="actions"></slot>
        </div>
      </div>
    </div>

    <!-- Progress bar accent -->
    <div class="h-0.5 bg-gray-700 overflow-hidden">
      <div class="h-full bg-gradient-to-r from-blue-400 to-blue-500 w-full"></div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { BackIcon } from '@/components/icons'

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
