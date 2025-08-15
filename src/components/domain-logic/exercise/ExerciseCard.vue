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

    <!-- Progress Tracks -->
    <Transition
      enter-active-class="transition-all duration-300 ease-in-out"
      leave-active-class="transition-all duration-300 ease-in-out"
      enter-from-class="opacity-0 max-h-0 transform -translate-y-2"
      enter-to-class="opacity-100 max-h-96 transform translate-y-0"
      leave-from-class="opacity-100 max-h-96 transform translate-y-0"
      leave-to-class="opacity-0 max-h-0 transform -translate-y-2"
    >
      <div
        v-if="showSets && exercise.progressTracks && exercise.progressTracks.length > 0"
        class="bg-gray-900/50 rounded-lg overflow-hidden"
      >
        <div class="space-y-2">
          <ProgressTrack
            v-for="track in exercise.progressTracks"
            :key="`${track.id}-${track.progressData?.[0]?.createdAt}`"
            :track="track"
          />
        </div>
      </div>
    </Transition>

    <!-- Dropdown Menu -->
    <ExerciseCardActions
      :popup-id="popupId"
      :trigger-element="menuButton"
      @edit="emit('edit')"
      @change-color="emit('change-color', props.exercise)"
      @toggle-reorder="emit('toggle-reorder')"
      @remove="handleDeleteExercise"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Exercise } from '@/models/ExerciseModel.ts'
import ProgressTrack from '@/components/domain-logic/exercise/ProgressTrack.vue'
// Removed ColorPickerModal import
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
const popupStore = usePopupStore()
const popupId = computed(() => `exercise-actions-${props.exercise.id}`) 

const handleDeleteExercise = async () => {
  await handleAsync(
    async () => {
      const exerciseService = new ExerciseService()
      await exerciseService.deleteFullCascade(props.exercise.id)
      emit('remove')
    },
    {
      errorMessage: 'Failed to delete exercise',
      successMessage: 'Exercise deleted successfully',
    }
  )
  popupStore.close(popupId.value)
}

</script>
