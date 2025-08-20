<template>
  <header
    class="bg-gradient-to-br from-gray-800/60 to-gray-800/30 backdrop-blur-md text-white border-b border-gray-700/30 fixed top-0 left-0 right-0 z-20 transition-all duration-400"
    :class="{ 'shadow-lg shadow-black/30': isScrolled }"
  >
    <div
      class="max-w-2xl mx-auto px-4 transition-all duration-300"
      :class="isScrolled ? 'py-3' : 'py-4'"
    >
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
              class="font-semibold tracking-tight ml-3.5 transition-all duration-300 text-white truncate"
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

  <!-- Spacer to prevent content from going under fixed header -->
  <div
    class="transition-all duration-400"
    :class="isScrolled ? 'h-[76px] mb-2' : 'h-[88px] mb-4'"
  ></div>
</template>

<script setup lang="ts">

interface Props {
  title: string
  subtitle?: string
  showBack?: boolean
}

defineProps<Props>()

defineSlots<{
  actions(): any
}>()

defineEmits(['back'])

const router = useRouter()

const handleBack = () => {
  if (window.history.length > 1) {
    router.go(-1) // Go back in history
  } else {
    router.push('/') // Fallback to home if no history
  }
}

const isScrolled = ref(false)
let ticking = false

const handleScroll = () => {
  if (!ticking) {
    requestAnimationFrame(() => {
      const scrollY = window.scrollY
      const threshold = 21 // Higher threshold for more stability

      // Add hysteresis - different thresholds for scrolling up vs down
      const currentState = isScrolled.value
      let shouldBeScrolled = currentState

      if (!currentState && scrollY > threshold) {
        // Scrolling down past threshold
        shouldBeScrolled = true
      } else if (currentState && scrollY < threshold - 20) {
        // Scrolling up with some buffer (hysteresis)
        shouldBeScrolled = false
      }

      if (isScrolled.value !== shouldBeScrolled) {
        isScrolled.value = shouldBeScrolled
      }

      ticking = false
    })
    ticking = true
  }
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>
