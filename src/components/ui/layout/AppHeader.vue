<template>
  <header
    class="bg-gradient-to-br from-gray-800/60 to-gray-800/30 backdrop-blur-md text-white border-b border-gray-700/30 fixed top-0 left-0 right-0 z-20"
    :style="headerStyles"
    ref="headerRef"
  >
    <div class="max-w-2xl mx-auto px-4" :style="containerStyles">
      <!-- Content with compact design -->
      <div class="flex items-center gap-3">
        <!-- Back button -->
        <button
          v-if="showBack"
          @click="handleBack"
          class="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-700/50 rounded-md transition-all duration-200 flex-shrink-0 border border-gray-600/30 hover:border-gray-500/50"
        >
          <BackIcon class="w-4 h-4" />
        </button>

        <!-- Title section -->
        <div class="min-w-0 flex-1">
          <!-- Title -->
          <div class="flex items-center gap-2">
            <h1
              class="font-semibold tracking-tight ml-3.5 text-white truncate"
              :style="titleStyles"
            >
              {{ title }}
            </h1>
          </div>

          <!-- Subtitle -->
          <p
            v-if="props.subtitle"
            class="text-gray-400 text-sm ml-3.5 truncate overflow-hidden"
            :style="subtitleStyles"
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

  <!-- Dynamic spacer that matches actual header height -->
  <div :style="spacerStyles"></div>
</template>

<script setup lang="ts">
interface Props {
  title: string
  subtitle?: string
  showBack?: boolean
}

const props = defineProps<Props>()

defineSlots<{
  actions(): any
}>()

defineEmits(['back'])

const router = useRouter()
const route = useRoute()
const headerRef = ref<HTMLElement>()

const handleBack = () => {
  if (window.history.length > 1) {
    router.go(-1)
  } else {
    router.push('/')
  }
}

// Scroll progress (0 = not scrolled, 1 = fully shrunk)
const scrollProgress = ref(0)
const headerHeight = ref(80) // Default height
let ticking = false
let heightUpdateQueued = false

// Configuration
const SCROLL_START = 0 // Start shrinking immediately
const SCROLL_COMPLETE = 80 // Fully shrunk at 80px scroll
const MIN_PADDING_Y = 8 // Smaller padding when shrunk
const MAX_PADDING_Y = 16 // 4 * 4px (py-4)
const MIN_TITLE_SIZE = 15 // Smaller title when shrunk
const MAX_TITLE_SIZE = 18 // text-lg

// Linear interpolation - keep simple
const lerp = (start: number, end: number, progress: number): number => {
  return start + (end - start) * progress
}

// Calculate theoretical header height based on current scroll progress
const getTheoreticalHeaderHeight = (): number => {
  const basePadding = lerp(MAX_PADDING_Y, MIN_PADDING_Y, scrollProgress.value)
  const titleHeight = lerp(MAX_TITLE_SIZE, MIN_TITLE_SIZE, scrollProgress.value)
  const subtitleHeight = props.subtitle ? 20 * (1 - scrollProgress.value) : 0
  const subtitleMargin = props.subtitle ? 2 * (1 - scrollProgress.value) : 0
  const progressBarHeight = 2 // 0.5 rem = 2px
  const extraSpacing = 8 // Account for gaps and other spacing

  return (
    basePadding * 2 +
    titleHeight +
    subtitleHeight +
    subtitleMargin +
    progressBarHeight +
    extraSpacing
  )
}

const updateHeaderHeight = () => {
  if (!heightUpdateQueued) {
    heightUpdateQueued = true
    requestAnimationFrame(() => {
      if (headerRef.value) {
        // Use the larger of actual height or theoretical height to prevent content jumping
        const actualHeight = headerRef.value.offsetHeight
        const theoreticalHeight = getTheoreticalHeaderHeight()
        headerHeight.value = Math.max(actualHeight, theoreticalHeight)
      }
      heightUpdateQueued = false
    })
  }
}

const handleScroll = () => {
  if (!ticking) {
    requestAnimationFrame(() => {
      const scrollY = window.scrollY

      // Simple, direct calculation
      const rawProgress = Math.max(
        0,
        Math.min(1, (scrollY - SCROLL_START) / (SCROLL_COMPLETE - SCROLL_START)),
      )

      // Only update if there's a meaningful change
      if (Math.abs(scrollProgress.value - rawProgress) > 0.005) {
        scrollProgress.value = rawProgress
        // Update header height when scroll progress changes significantly
        updateHeaderHeight()
      }

      ticking = false
    })
    ticking = true
  }
}

const containerStyles = computed(() => {
  const paddingY = lerp(MAX_PADDING_Y, MIN_PADDING_Y, scrollProgress.value)
  return {
    paddingTop: `${paddingY}px`,
    paddingBottom: `${paddingY}px`,
  }
})

const headerStyles = computed(() => {
  const shadowOpacity = scrollProgress.value * 0.3
  return {
    boxShadow: `0 10px 15px -3px rgba(0, 0, 0, ${shadowOpacity}), 0 4px 6px -2px rgba(0, 0, 0, ${shadowOpacity * 0.5})`,
  }
})

const titleStyles = computed(() => {
  const fontSize = lerp(MAX_TITLE_SIZE, MIN_TITLE_SIZE, scrollProgress.value)
  return {
    fontSize: `${fontSize}px`,
  }
})

const subtitleStyles = computed(() => {
  const opacity = 1 - scrollProgress.value
  const maxHeight = 20
  const height = maxHeight * (1 - scrollProgress.value)
  const marginTop = 2 * (1 - scrollProgress.value)

  return {
    opacity,
    height: `${height}px`,
    marginTop: `${marginTop}px`,
    lineHeight: '20px',
    transition: 'none',
  }
})

// Dynamic spacer that matches the actual header height
const spacerStyles = computed(() => {
  // Always use theoretical height as minimum to prevent content jumping
  const theoreticalHeight = getTheoreticalHeaderHeight()
  const finalHeight = Math.max(headerHeight.value, theoreticalHeight)

  return {
    height: `${finalHeight + 8}px`, // Reduced from 15px to 8px for better spacing
  }
})

// Watch for route changes and reset scroll progress
watch(
  () => route.fullPath,
  () => {
    scrollProgress.value = 0
    nextTick(() => {
      updateHeaderHeight()
      handleScroll() // Update based on actual scroll position
    })
  },
  { immediate: true },
)

// Watch for scroll progress changes to update header height
watch(
  scrollProgress,
  () => {
    updateHeaderHeight()
  },
  { flush: 'post' }, // Run after DOM updates
)

onMounted(() => {
  // Reset scroll progress for new route
  scrollProgress.value = 0

  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('resize', updateHeaderHeight, { passive: true })

  // Initialize header height and scroll position with multiple checks
  nextTick(() => {
    updateHeaderHeight()
    handleScroll() // Set correct initial state based on scroll position

    // Double-check after a short delay to handle any layout shifts
    setTimeout(() => {
      updateHeaderHeight()
    }, 100)
  })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('resize', updateHeaderHeight)
})

// Watch for changes in content that might affect header height
watch([() => props.title, () => props.subtitle, () => props.showBack], () => {
  nextTick(() => {
    updateHeaderHeight()
    // Also ensure we account for the new content size in our calculations
    setTimeout(() => {
      updateHeaderHeight()
    }, 50)
  })
})
</script>
