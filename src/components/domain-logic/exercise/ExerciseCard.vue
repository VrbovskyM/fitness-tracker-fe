<template>
  <div v-bind="$attrs" class="">
    <!-- Exercise Header -->
    <div class="flex gap-4 mb-2">
      <!-- Drag Handle (only visible in reorder mode) -->
      <div
        v-if="isReorderMode"
        class="drag-handle text-gray-400 hover:text-gray-300 mt-4 cursor-grab"
      >
        <DragHandle />
      </div>

      <ExerciseHeader
        :exercise="exercise"
        :clickable="!isReorderMode"
        @click="$emit('toggle-sets')"
        class="flex-1"
      >
        <template #action>
          <!-- Menu Button -->
          <button
            ref="menuButton"
            @click.stop="popupStore.toggle(popupId)"
            class="text-gray-400 hover:text-gray-300 p-3 rounded-lg hover:bg-gray-700 transition-colors h-10 w-10 flex items-center justify-center"
          >
            ⋯
          </button>
        </template>
      </ExerciseHeader>
    </div>

    <!-- Progress Tracks with optimized transition -->
    <div 
      class="overflow-hidden transition-all duration-200 ease-out"
      :style="containerStyles"
    >
      <div
        v-if="showSets && exercise.progressTracks && exercise.progressTracks.length > 0"
        ref="contentRef"
        class="bg-gray-900/50 rounded-lg transition-opacity duration-200"
        :style="contentStyles"
      >
        <div class="space-y-2">
          <ProgressTrack
            v-for="track in exercise.progressTracks"
            :key="`${track.id}-${track.progressData?.[0]?.createdAt}`"
            :track="track"
          />
        </div>
      </div>
    </div>

    <!-- Dropdown Menu -->
    <ExerciseCardActions
      :popup-id="popupId"
      :trigger-element="menuButton"
      @edit="emit('edit')"
      @change-color="emit('change-color', props.exercise)"
      @toggle-reorder="emit('toggle-reorder')"
      @remove="emit('remove')"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, watch } from 'vue'
import type { Exercise } from '@/models/ExerciseModel.ts'
import ProgressTrack from '@/components/domain-logic/exercise/ProgressTrack.vue'
import DragHandle from '@/components/ui/base/DragHandle.vue'
import { ExerciseService } from '@/services/ExerciseService.ts'
import { usePopupStore } from '@/stores/popupStore.ts'
import ExerciseHeader from '../../ui/domain/exercise/ExerciseHeader.vue'
import ExerciseCardActions from './ExerciseCardActions.vue'
import { handleAsync } from '@/utils/handleAsync'
defineOptions({ inheritAttrs: false })

const props = defineProps<{
  exercise: Exercise
  showSets?: boolean
  isReorderMode?: boolean
}>()

const emit = defineEmits<{
  edit: []
  remove: []
  'change-color': [exercise: Exercise]
  'toggle-sets': []
  'toggle-reorder': []
}>()

const menuButton = ref<HTMLElement | null>(null)
const contentRef = ref<HTMLElement | null>(null)
const popupStore = usePopupStore()
const popupId = computed(() => `exercise-actions-${props.exercise.id}`)

// Dynamic height management
const contentHeight = ref(0)
const isAnimating = ref(false)

const updateHeight = async () => {
  await nextTick()
  if (contentRef.value) {
    return contentRef.value.scrollHeight
  }
  return 0
}

// Watch for showSets changes to handle opening/closing animations
watch(() => props.showSets, async (newValue) => {
  if (newValue) {
    // Opening: animate from 0 to actual height
    isAnimating.value = true
    contentHeight.value = 0 // Start from 0
    
    await nextTick() // Wait for DOM update
    const targetHeight = await updateHeight()
    
    // Small delay to ensure starting state is rendered
    requestAnimationFrame(() => {
      contentHeight.value = targetHeight
    })
    
    // Reset animating state after animation completes
    setTimeout(() => {
      isAnimating.value = false
    }, 200)
    
  } else {
    // Closing: animate from current height to 0
    isAnimating.value = true
    const currentHeight = await updateHeight()
    contentHeight.value = currentHeight
    
    await nextTick()
    requestAnimationFrame(() => {
      contentHeight.value = 0
    })
    
    // Reset animating state after animation completes
    setTimeout(() => {
      isAnimating.value = false
    }, 200)
  }
}, { immediate: false })

// Watch for content changes that might affect height (when already open)
watch(
  () => props.exercise.progressTracks,
  async () => {
    if (props.showSets && !isAnimating.value) {
      // Only update height if already open and not currently animating
      contentHeight.value = await updateHeight()
    }
  },
  { deep: true }
)

const containerStyles = computed(() => {
  return {
    height: `${contentHeight.value}px`,
    marginTop: props.showSets ? '8px' : '0px'
  }
})

const contentStyles = computed(() => {
  if (!props.showSets) {
    return {
      opacity: '0',
      transform: 'translateY(-8px)'
    }
  }
  
  return {
    opacity: '1',
    transform: 'translateY(0px)'
  }
})
</script>