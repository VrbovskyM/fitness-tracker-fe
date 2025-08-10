<template>
  <Modal :modal-id="'create-exercise'" modal-class="max-w-2xl mx-5">
    <div class="space-y-6">
      <!-- Header -->
      <div class="text-center">
        <h2 class="text-xl font-semibold text-white mb-2">
          {{ isEdit ? 'Edit Exercise' : 'Create New Exercise' }}
        </h2>
        <p class="text-gray-400 text-sm">
          {{ isEdit ? 'Update your custom exercise' : 'Add a custom exercise to your library' }}
        </p>
      </div>

      <!-- Exercise Image Selection -->
      <div class="space-y-3">
        <label class="block text-sm font-medium text-gray-300">Exercise Image</label>
        <div class="flex items-center gap-4">
          <ExerciseImage
            :image-url="form.imageUrl"
            :name="form.name || 'New Exercise'"
            size="large"
          />
          <div class="flex-1 space-y-2">
            <input
              v-model="form.imageUrl"
              type="url"
              class="w-full bg-gray-700 text-white rounded-lg px-3 py-2 border border-gray-600 focus:border-blue-500 focus:outline-none text-sm"
              placeholder="Enter image URL (optional)"
            />
            <button
              type="button"
              class="text-xs text-blue-400 hover:text-blue-300 transition-colors"
              @click="uploadImage"
            >
              Or upload from device
            </button>
          </div>
        </div>
      </div>

      <!-- Exercise Name -->
      <div class="space-y-2">
        <label class="block text-sm font-medium text-gray-300">Exercise Name *</label>
        <input
          v-model="form.name"
          type="text"
          class="w-full bg-gray-700 text-white rounded-lg px-3 py-2 border border-gray-600 focus:border-blue-500 focus:outline-none"
          placeholder="Enter exercise name"
          required
        />
      </div>

      <!-- Exercise Description -->
      <div class="space-y-2">
        <label class="block text-sm font-medium text-gray-300">Description</label>
        <textarea
          v-model="form.description"
          class="w-full bg-gray-700 text-white rounded-lg px-3 py-2 border border-gray-600 focus:border-blue-500 focus:outline-none resize-none"
          rows="3"
          placeholder="Describe the exercise (optional)"
        ></textarea>
      </div>

      <!-- Muscle Groups -->
      <div class="space-y-2">
        <label class="block text-sm font-medium text-gray-300">Primary Muscle Groups</label>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="muscle in availableMuscles"
            :key="muscle.id"
            type="button"
            @click="toggleMuscle(muscle)"
            :class="[
              'px-3 py-1 rounded-full text-xs font-medium transition-colors',
              form.muscleGroups.some((m) => m.id === muscle.id)
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600',
            ]"
          >
            {{ muscle.name }}
          </button>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="flex gap-3 pt-4">
        <button
          type="button"
          @click="modalStore.close('create-exercise')"
          class="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
        >
          Cancel
        </button>
        <button
          type="button"
          @click="handleSave"
          :disabled="!form.name.trim()"
          class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {{ isEdit ? 'Update Exercise' : 'Create Exercise' }}
        </button>
      </div>
    </div>
  </Modal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import ExerciseImage from '@/components/exercise/ExerciseImage.vue'
import Modal from '@/components/ui/Modal.vue'
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel.ts'
import type { MuscleGroup } from '@/models/MuscleGroupModel'
import { muscleGroups } from '@/mocks'
import { useModalStore } from '@/stores/modalStore'
interface Props {
  exercise?: ExerciseTemplate | null
  isEdit?: boolean
}

interface Emits {
  (e: 'save', exercise: Partial<ExerciseTemplate>): void
  (e: 'cancel'): void
}

const props = withDefaults(defineProps<Props>(), {
  exercise: null,
  isEdit: false,
})
const modalStore = useModalStore()

// Form state
const form = ref({
  name: '',
  description: '',
  imageUrl: '',
  muscleGroups: [] as MuscleGroup[],
})

// Available muscle groups
const availableMuscles = muscleGroups

// Initialize form with existing exercise data
watch(
  () => props.exercise,
  (exercise) => {
    if (exercise) {
      form.value = {
        name: exercise.name || '',
        description: exercise.description || '',
        imageUrl: exercise.imageUrl || '',
        muscleGroups: [
          { id: 3, name: 'Quadriceps' },
          { id: 4, name: 'Glutes' },
        ],
      }
    }
  },
  { immediate: true },
)

const toggleMuscle = (muscle: MuscleGroup) => {
  const index = form.value.muscleGroups.findIndex((m) => m.id === muscle.id)
  if (index > -1) {
    form.value.muscleGroups.splice(index, 1)
  } else {
    form.value.muscleGroups.push(muscle)
  }
}

const uploadImage = () => {
  // TODO: Implement image upload
  console.log('Upload image clicked')
}

const handleSave = (newExercise: Partial<ExerciseTemplate>) => {
  // Create a proper exercise object with an ID
  /* const exercise: ExerciseTemplate = {
        id: Date.now(), // Generate unique ID
        userId: mockData.users[0],
        name: newExercise.name || 'New ExerciseTemplate',
        description: newExercise.description,
        imageUrl: newExercise.imageUrl,
        muscleGroups: newExercise.muscleGroups || [],
        ...newExercise
    } as ExerciseTemplate

    // Add the new exercise to the system exercises list
    systemExercises.value.unshift(exercise)

    // Automatically select the newly created exercise
    selectExercise(exercise)

    console.log('New exercise created and selected:', exercise.name)
    showCreateExerciseModal.value = false */
}
</script>
