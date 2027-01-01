<template>
  <header
    class="gradient-surface-br backdrop-blur-md text-primary border-b border-muted fixed top-0 left-0 right-0 z-20"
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
          class="hover:cursor-pointer w-8 h-8 flex items-center justify-center text-muted hover:text-primary hover:bg-hover rounded-md transition-all duration-200 flex-shrink-0 border border-subtle hover:border-default"
        >
          <BackIcon class="w-4 h-4" />
        </button>

        <!-- Title section -->
        <div class="min-w-0 flex-1">
          <!-- Title -->
          <div class="flex items-center gap-2">
            <h1
              class="font-semibold tracking-tight ml-3.5 text-primary truncate"
              :style="titleStyles"
            >
              {{ title }}
            </h1>
          </div>

          <!-- Subtitle -->
          <p
            v-if="props.subtitle"
            class="text-muted text-sm ml-3.5 truncate overflow-hidden"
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

      <!-- Progress bar accent -->
    </div>
    <div class="h-0.5 bg-subtle overflow-hidden">
      <div
        class="h-full w-full"
        :class="route.meta.secondaryAccent ? 'bg-accent-secondary-stats' : 'bg-accent-stats'"
      ></div>
    </div>
  </header>

  <!-- Dynamic spacer that matches actual header height -->
  <div :style="spacerStyles"></div>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import BackIcon from '@/components/icons/BackIcon.vue'

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  title: string
  subtitle?: string
  showBack?: boolean
}

// ======================
// PROPS
// ======================
const props = defineProps<Props>()

// ======================
// SLOTS
// ======================
defineSlots<{
  actions(): any
}>()

// ======================
// EMITS
// ======================
defineEmits(['back'])

// ======================
// COMPOSABLES & SERVICES
// ======================
const router = useRouter()
const route = useRoute()

// ======================
// REACTIVE STATE
// ======================
const headerRef = ref<HTMLElement>()
const scrollProgress = ref(0)
const headerHeight = ref(80)
let ticking = false
let heightUpdateQueued = false

// ======================
// CONSTANTS
// ======================
const SCROLL_START = 0
const SCROLL_COMPLETE = 80
const MIN_PADDING_Y = 8
const MAX_PADDING_Y = 16
const MIN_TITLE_SIZE = 15
const MAX_TITLE_SIZE = 18

// ======================
// COMPUTED
// ======================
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

const spacerStyles = computed(() => {
  const theoreticalHeight = getTheoreticalHeaderHeight()
  const finalHeight = Math.max(headerHeight.value, theoreticalHeight)

  return {
    height: `${finalHeight + 8}px`,
  }
})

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

const lerp = (start: number, end: number, progress: number): number => {
  return start + (end - start) * progress
}

const getTheoreticalHeaderHeight = (): number => {
  const basePadding = lerp(MAX_PADDING_Y, MIN_PADDING_Y, scrollProgress.value)
  const titleHeight = lerp(MAX_TITLE_SIZE, MIN_TITLE_SIZE, scrollProgress.value)
  const subtitleHeight = props.subtitle ? 20 * (1 - scrollProgress.value) : 0
  const subtitleMargin = props.subtitle ? 2 * (1 - scrollProgress.value) : 0
  const progressBarHeight = 2
  const extraSpacing = 8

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

      const rawProgress = Math.max(
        0,
        Math.min(1, (scrollY - SCROLL_START) / (SCROLL_COMPLETE - SCROLL_START)),
      )

      if (Math.abs(scrollProgress.value - rawProgress) > 0.005) {
        scrollProgress.value = rawProgress
        updateHeaderHeight()
      }

      ticking = false
    })
    ticking = true
  }
}

// ======================
// WATCHERS
// ======================
watch(
  () => route.fullPath,
  () => {
    scrollProgress.value = 0
    nextTick(() => {
      updateHeaderHeight()
      handleScroll()
    })
  },
  { immediate: true },
)

watch(
  scrollProgress,
  () => {
    updateHeaderHeight()
  },
  { flush: 'post' },
)

watch([() => props.title, () => props.subtitle, () => props.showBack], () => {
  nextTick(() => {
    updateHeaderHeight()
    setTimeout(() => {
      updateHeaderHeight()
    }, 50)
  })
})

// ======================
// LIFECYCLE HOOKS
// ======================
onMounted(() => {
  scrollProgress.value = 0

  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('resize', updateHeaderHeight, { passive: true })

  nextTick(() => {
    updateHeaderHeight()
    handleScroll()

    setTimeout(() => {
      updateHeaderHeight()
    }, 100)
  })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('resize', updateHeaderHeight)
})
</script>
