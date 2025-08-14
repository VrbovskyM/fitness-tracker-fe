<template>
  <Modal
    :modal-id="'create-edit-exercise'"
    :fullScreen="true"
    :title="props.exercise ? 'Edit Exercise' : 'Create Exercise'"
    :subtitle="
      props.exercise ? `Editing: ${props.exercise?.exerciseTemplate?.name ?? 'No name'}` : ''
    "
    modal-class="w-screen h-screen max-w-none max-h-none m-0 rounded-none"
  >
    <div class="h-screen flex flex-col bg-gray-900">
      <!-- Clean Header -->
      <div class="p-4">
        <div class="flex items-center gap-3">
          <!-- Search section - clean design -->
          <div class="flex-1 min-w-0">
            <ExerciseSearch @selected-exercise="selectExercise" :editingExercise="props.exercise" />
          </div>

          <!-- Save button -->
          <button
            @click="handleSave"
            class="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white px-4 py-2 rounded-lg transition-all duration-200 font-medium text-sm flex items-center gap-2 flex-shrink-0"
          >
            <CheckIcon class="w-4 h-4" />
            Save
          </button>
        </div>

        <!-- Progress bar -->
        <div class="mt-3 h-0.5 bg-gray-700 rounded-full overflow-hidden">
          <div class="h-full bg-gradient-to-r from-purple-400/80 to-purple-500/80 w-full"></div>
        </div>
      </div>

      <!-- Content -->
      <div class="px-4 py-4 flex-1 space-y-4">
        <!-- Exercise Header -->
        <ExerciseHeader :exercise="currentExercise as Exercise" />

        <!-- Exercise Notes -->
        <div
          class="bg-gradient-to-br from-gray-800/60 to-gray-800/30 backdrop-blur-sm rounded-lg p-3 border border-gray-700/30"
        >
          <div class="flex items-center gap-2 mb-2">
            <div class="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
            <label class="text-sm font-medium text-white">Exercise Notes</label>
          </div>
          <div class="relative">
            <FormTextArea
              id="create-edit-exercise-notes"
              v-model="currentExercise.note"
              class="w-full bg-gray-900/30 text-white text-sm px-3 py-2 rounded-lg border border-gray-600/30 focus:border-purple-400 focus:outline-none resize-none transition-all placeholder-gray-500"
              rows="2"
              placeholder="Add notes about form, modifications, etc..."
            />
            <!-- Pencil icon -->
            <div class="absolute right-2 top-2">
              <PencilIcon class="w-3 h-3 text-gray-600" />
            </div>
          </div>
        </div>

        <!-- Progress Tracks Section -->
        <div class="space-y-2">
          <!-- Sets List -->
          <div v-if="currentExercise?.progressTracks?.length" class="space-y-2">
            <div v-for="(track, index) in currentExercise.progressTracks" :key="track.id">
              <ProgressTrack
                :track="track"
                @pop-progress-track="removeTrack(index)"
                :editSet="true"
              />
            </div>
          </div>

          <!-- Add Set Button -->
          <AppButton
            :class="{
              'w-full': true,
              'mb-20': currentExercise?.progressTracks?.length !== 0,
            }"
            color="purple"
            :icon="PlusIcon"
            icon-position="left"
            variant="secondary"
            @click="addNewTrack"
          >
            Add Set
          </AppButton>
          <!-- Empty State -->
          <EmptyState
            v-if="currentExercise?.progressTracks?.length === 0"
            title="No sets yet"
            description="Add your first set"
            size="sm"
            variant="default"
          />
        </div>
      </div>
    </div>
  </Modal>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { handleAsync } from '@/utils/handleAsync'
import type { Exercise } from '@/models/ExerciseModel.ts'
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel.ts'
import Modal from '@/components/ui/interaction/Modal.vue'
import { PlusIcon, CheckIcon, PencilIcon } from '@/components/icons'
import { useModalStore } from '@/stores/modalStore.ts'
import { ExerciseService } from '@/services/ExerciseService.ts'
import { useDaySelection } from '@/composables/useDaySelection.ts'
import { useFlashStore } from '@/stores/flashStore.ts'
import ExerciseSearch from '@/components/ui/domain/exercise/ExerciseSearch.vue'
import FormTextArea from '@/components/ui/form/FormTextArea.vue'
import ExerciseHeader from '@/components/ui/domain/exercise/ExerciseHeader.vue'
import ProgressTrack from '@/components/domain-logic/exercise/ProgressTrack.vue'
import EmptyState from '@/components/ui/feedback/EmptyState.vue'
import AppButton from '@/components/ui/base/AppButton.vue'
interface Props {
  exercise?: Exercise | null
}
const props = defineProps<Props>()
interface Emits {
  'push-exercise': [exercise: Exercise]
}
const emit = defineEmits<Emits>()
const modalStore = useModalStore()
const flashStore = useFlashStore()
const { activeDayId } = useDaySelection()
// State
const currentExercise = ref<Partial<Exercise>>(
  props.exercise || {
    note: '',
    order: 0,
    exerciseTemplate: undefined,
    progressTracks: [],
  },
)

const handleSave = async (): Promise<void> => {
  if (!currentExercise.value?.exerciseTemplate) {
    flashStore.error('Please select an exercise first.')
    return
  }

  await handleAsync(
    async () => {
      const exerciseService = new ExerciseService()
      let savedExercise: Exercise

      if (!props.exercise) {
        const currentExerciseCount = activeDayId.value
          ? await exerciseService.getCountByExerciseDayId(activeDayId.value)
          : 0
        const newExercise = {
          exerciseTemplateId: currentExercise.value.exerciseTemplate!.id,
          exerciseTemplate: currentExercise.value.exerciseTemplate,
          exerciseDayId: activeDayId.value ?? undefined,
          order: currentExerciseCount + 1,
          color: undefined,
          note: currentExercise.value.note || '',
          progressTracks: currentExercise.value.progressTracks || [],
        }
        savedExercise = await exerciseService.create(newExercise)
      } else {
        await exerciseService.update(currentExercise.value)
        savedExercise = currentExercise.value as Exercise
      }

      emit('push-exercise', savedExercise)
      modalStore.close('create-edit-exercise')
    },
    {
      errorMessage: 'Failed to save exercise. Please try again.',
      successMessage: props.exercise
        ? 'Exercise updated successfully'
        : 'Exercise created successfully',
    },
  )
}

const addNewTrack = () => {
  if (!currentExercise.value.progressTracks) {
    currentExercise.value.progressTracks = []
  }

  const order = currentExercise.value.progressTracks?.length + 1
  const newTrack = {
    id: -1,
    exerciseId: currentExercise.value.id || 0,
    name: `Set ${order}`,
    order: order,
    progressData: [
      {
        id: -1,
        progressTrackId: -1,
        weight: 0,
        reps: 0,
        note: '',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ],
  }
  currentExercise.value.progressTracks.push(newTrack)
}

const removeTrack = (index: number) => {
  currentExercise.value.progressTracks?.splice(index, 1)
}

const selectExercise = (exercise: ExerciseTemplate | Exercise) => {
  if ('exerciseTemplate' in exercise) {
    currentExercise.value = exercise
  } else {
    currentExercise.value.exerciseTemplateId = exercise.id
    currentExercise.value.exerciseTemplate = exercise as ExerciseTemplate
  }
}

import { watch } from 'vue'

const resetCurrentExercise = () => {
  if (props.exercise) {
    // Editing existing exercise - create deep copy
    currentExercise.value = {
      ...props.exercise,
      progressTracks:
        props.exercise.progressTracks?.map((track) => ({
          ...track,
          progressData: track.progressData?.map((data) => ({ ...data })) || [],
        })) || [],
    }
  } else {
    // Creating new exercise
    currentExercise.value = {
      note: '',
      order: 0,
      exerciseTemplate: undefined,
      progressTracks: [],
    }
  }
}

// Watch props changes (for switching between edit/create)
watch(
  () => props.exercise,
  () => {
    resetCurrentExercise()
  },
  { immediate: true, deep: true },
)

// Also watch modal open state to handle create-to-create transitions
watch(
  () => modalStore.isOpen('create-edit-exercise'),
  (isOpen) => {
    if (isOpen) {
      resetCurrentExercise()
    }
  },
)
</script>
