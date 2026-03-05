<template>
  <div class="bg-main border-b border-default shadow-sm">
    <div class="pb-3">
      <!-- Horizontal scrollable days -->
      <div
        ref="scrollContainer"
        class="flex gap-3 overflow-x-auto scrollbar-hide pb-1 cursor-grab select-none"
        @wheel="handleWheel"
        @mousedown="handleMouseDown"
        @mousemove="handleMouseMove"
        @mouseup="handleMouseUp"
        @mouseleave="handleMouseUp"
      >
        <template v-if="props.isLoading">
          <DayPillSkeleton v-for="n in 3" :key="n" />
        </template>
        <DayPill
          v-for="day in props.days"
          :key="day.id"
          :day="day"
          :ref="(el) => setDayPillRef(day.id, el)"
        />

        <!-- Add Day Button - Different design -->
        <AppButton
          v-if="!props.isLoading"
          @click="modalStore.open('create-day')"
          variant="secondary"
          intent="success"
          border="none"
          :icon="PlusIcon"
          class="text-sm flex-shrink-0 whitespace-nowrap py-1.5 px-3 gap-2"
        >
          Add Day
        </AppButton>
      </div>
    </div>

    <CreateDayForm :exerciseDays="props.days" />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, onBeforeUpdate, type ComponentPublicInstance } from 'vue'
import DayPill from './DayPill.vue'
import DayPillSkeleton from '@/components/ui/skeletons/DayPillSkeleton.vue'
import CreateDayForm from '@/components/domain/exercise-day/CreateDayForm.vue'
import AppButton from '@/components/ui/base/AppButton.vue'
import { PlusIcon } from '@/components/icons'
import { useModalStore } from '@/stores/modalStore.ts'
import { useDaySelection } from '@/composables/domain/useDaySelection.ts'
import type { ExerciseDay } from '@/models/ExerciseDayModel.ts'

// ===== COMPOSABLES & SERVICES =====
const modalStore = useModalStore()
const { activeDayId } = useDaySelection()

// ===== PROPS & EMITS =====
const props = defineProps<{
  days: ExerciseDay[]
  isLoading: boolean
}>()

// ===== REFS =====
const scrollContainer = ref<HTMLElement>()
const dayPillRefs = ref<Record<number, HTMLElement>>({})

// Mouse drag state
const isDragging = ref(false)
const startX = ref(0)
const scrollLeft = ref(0)

// ===== METHODS =====
const setDayPillRef = (dayId: number | undefined, el: Element | ComponentPublicInstance | null) => {
  if (dayId && el) {
    // Handle both component instances and direct elements
    const element =
      el instanceof Element
        ? (el as HTMLElement)
        : ((el as ComponentPublicInstance)?.$el as HTMLElement)
    if (element) {
      dayPillRefs.value[dayId] = element
    }
  }
}

const scrollToSelectedDay = async () => {
  if (!activeDayId.value || !scrollContainer.value) return

  await nextTick()

  const selectedDayElement = dayPillRefs.value[activeDayId.value]
  if (!selectedDayElement) return

  const container = scrollContainer.value
  const containerRect = container.getBoundingClientRect()
  const elementRect = selectedDayElement.getBoundingClientRect()

  // Position of the element relative to the scroll container's visible area
  const elementRelativeLeft = elementRect.left - containerRect.left + container.scrollLeft
  const elementWidth = elementRect.width
  const containerWidth = containerRect.width

  // Calculate the scroll position to center the element, clamped to valid range
  const scrollPosition = Math.max(0, elementRelativeLeft - containerWidth / 2 + elementWidth / 2)

  container.scrollTo({
    left: scrollPosition,
    behavior: 'smooth',
  })
}

// Mouse wheel horizontal scrolling
const handleWheel = (e: WheelEvent) => {
  if (!scrollContainer.value) return

  // Prevent default vertical scroll
  e.preventDefault()

  // Scroll horizontally based on wheel delta
  const scrollAmount = e.deltaY * 0.5
  scrollContainer.value.scrollLeft += scrollAmount
}

// Mouse drag scrolling
const handleMouseDown = (e: MouseEvent) => {
  if (!scrollContainer.value) return

  isDragging.value = true
  startX.value = e.pageX - scrollContainer.value.offsetLeft
  scrollLeft.value = scrollContainer.value.scrollLeft

  // Change cursor to grabbing
  scrollContainer.value.style.cursor = 'grabbing'

  // Prevent text selection
  e.preventDefault()
}

const handleMouseMove = (e: MouseEvent) => {
  if (!isDragging.value || !scrollContainer.value) return

  e.preventDefault()

  const x = e.pageX - scrollContainer.value.offsetLeft
  const walk = (x - startX.value) * 2 // Multiply for faster scroll
  scrollContainer.value.scrollLeft = scrollLeft.value - walk
}

const handleMouseUp = () => {
  if (!scrollContainer.value) return

  isDragging.value = false
  scrollContainer.value.style.cursor = 'grab'
}

// Clear refs before update to avoid stale references
onBeforeUpdate(() => {
  dayPillRefs.value = {}
})

// ===== WATCHERS =====
watch(
  activeDayId,
  () => {
    scrollToSelectedDay()
  },
  { immediate: true },
)

watch(
  () => props.days,
  () => {
    // Scroll to selected day after days are loaded/updated
    nextTick(() => {
      scrollToSelectedDay()
    })
  },
  { immediate: true },
)
</script>

<style scoped>
/* Custom scrollbar for better UX */
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.scrollbar-hide::-webkit-scrollbar {
  display: none;
}

/* Ensure smooth transitions for cursor changes */
.cursor-grab {
  transition: cursor 0.1s ease;
}

.cursor-grab:active {
  cursor: grabbing !important;
}
</style>

<style scoped>
.scrollbar-hide {
  /* Hide scrollbar for IE, Edge and Firefox */
  -ms-overflow-style: none;
  /* IE and Edge */
  scrollbar-width: none;
  /* Firefox */
}

/* Hide scrollbar for Chrome, Safari and Opera */
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
</style>
