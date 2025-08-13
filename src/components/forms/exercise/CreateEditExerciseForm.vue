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
      <!-- Header -->
       <div
        class="flex flex-row xs:flex-row px-5 flex gap-3 items-center py-5 border-b border-gray-700/50 relative"
      >
      <ExerciseSearch @selected-exercise="selectExercise" :editingExercise="props.exercise" />
      <AppButton
        variant="primary"
        color="blue"
        :icon="CheckIcon"
        icon-position="left"
        @click="handleSave"
        class="flex gap-2 w-32 xs:w-auto"
      >
        Save
      </AppButton>
    </div>
      <!-- Exercise content -->
      <div class="px-5 mt-6 overflow-y-auto flex-1 space-y-6">
        <div class="space-y-6">
          <div class=" rounded-lg ">
            <div class="flex gap-4 mb-4">
              <!-- Exercise Image -->
              <ExerciseImage
                :image-url="currentExercise?.exerciseTemplate?.imageUrl"
                :name="currentExercise?.exerciseTemplate?.name || 'Placeholder Exercise'"
              />

              <div class="flex-1 relative">
                <div
                  class="absolute inset-0 bg-gradient-to-r from-purple-900/20 to-transparent rounded-lg"
                ></div>

                <div class="relative px-3 py-2">
                  <!-- Exercise Name -->
                  <h3 id="exercise-name" class="text-sm font-semibold text-white mb-1">
                    {{ currentExercise?.exerciseTemplate?.name }}
                  </h3>
                  <p  class="text-gray-400 text-xs">{{ currentExercise.note }}</p>
                </div>
              </div>
            </div>

            <!-- Exercise Note -->
            <div>
              <label class="block text-sm font-medium text-gray-300 mb-2">Exercise Notes</label>
              <FormTextArea
                v-model="currentExercise.note"
                class="w-full bg-gray-700 text-white rounded-lg px-3 py-2 border border-gray-600 focus:border-blue-500 focus:outline-none resize-none"
                rows="2"
                placeholder="Add notes about this exercise (form cues, modifications, etc.)"
              ></FormTextArea>
            </div>
          </div>

          <!-- Progress Tracks Section -->
          <div>
            <!-- Progress Tracks List -->
            <div v-if="currentExercise?.progressTracks?.length" class="space-y-6 mb-6">
              <div v-for="(track, index) in currentExercise.progressTracks" :key="track.id">
                <div class="bg-gray-800/40 rounded p-1.5 mb-1 border border-gray-700/50 relative">
                  <div class="flex justify-between gap-3 mb-3 align-center items-center">
                    <!-- Set name -->
                    <input
                      v-model="track.name"
                      class="w-64 bg-gray-700 text-white text-sm font-medium px-3 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                      placeholder="Set name (e.g., Working Set, Warm-up)"
                    />

                    <button
                      id="form-delete-set-button"
                      @click="removeTrack(index)"
                      class="p-1.5 hover:bg-red-900/50 text-red-400 hover:text-red-300 rounded-lg transition-colors"
                    >
                      <TrashIcon class="w-5 h-5" />
                    </button>
                  </div>

                  <!-- Weight and Reps Row -->
                  <div class="w-48 flex gap-3 items-center mb-3">
                    <div class="flex items-center gap-2">
                      <input
                        id="form-weight-input"
                        type="number"
                        v-model="track.progressData![0].weight"
                        class="w-28 bg-gray-700 text-white text-sm px-2 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none text-center"
                        placeholder="0"
                      />
                      <span class="text-gray-400 text-sm">kg</span>
                    </div>

                    <span class="text-gray-400 text-sm">×</span>

                    <div class="flex items-center gap-2">
                      <input
                        id="form-reps-input"
                        type="number"
                        v-model="track.progressData![0].reps"
                        class="w-22 bg-gray-700 text-white text-sm px-2 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none text-center"
                        placeholder="0"
                      />
                      <span class="text-gray-400 text-sm">reps</span>
                    </div>
                  </div>

                  <!-- Notes -->
                  <div>
                    <input
                      id="form-progress-note-input"
                      type="text"
                      v-model="track.progressData![0].note"
                      class="w-full bg-gray-700 text-white text-sm px-3 py-2 rounded-lg border border-gray-600 focus:border-blue-500 focus:outline-none"
                      placeholder="Add note (RPE, form notes, etc.)"
                    />
                  </div>
                </div>
              </div>
            </div>

            <!-- Add Set Button - Always at bottom -->
            <button
              @click="addNewTrack"
              :class="[
                'w-full px-4 py-3 rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2',
                getSecondaryButtonColors('purple'),
              ]"
            >
              <PlusIcon class="w-4 h-4" />
              Add Set
            </button>

            <!-- Empty State -->
            <div
              v-if="currentExercise?.progressTracks?.length === 0"
              class="text-center py-12 mb-4"
            >
              <div class="text-4xl mb-3 opacity-50">🏋️</div>
              <h3 class="text-lg font-semibold text-gray-400 mb-2">No sets yet</h3>
              <p class="text-gray-500 text-sm">Add your first set to get started</p>
            </div>
          </div>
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
import ExerciseImage from '@/components/ui/domain/exercise/ExerciseImage.vue'
import Modal from '@/components/ui/interaction/Modal.vue'
import { PlusIcon, TrashIcon, CheckIcon } from '@/components/icons'
import { useTheme } from '@/composables/useTheme.ts'
import { useModalStore } from '@/stores/modalStore.ts'
import { ExerciseService } from '@/services/ExerciseService.ts'
import AppButton from '@/components/ui/base/AppButton.vue'
import { useDaySelection } from '@/composables/useDaySelection.ts'
import { useFlashStore } from '@/stores/flashStore.ts'
import ExerciseSearch from '@/components/ui/domain/exercise/ExerciseSearch.vue'
import FormTextArea from '@/components/ui/form/FormTextArea.vue'
interface Props {
  exercise?: Exercise | null
}
const props = defineProps<Props>()
interface Emits {
  'push-exercise': [exercise: Exercise]
}
const emit = defineEmits<Emits>()
const { getSecondaryButtonColors } = useTheme()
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
</script>
