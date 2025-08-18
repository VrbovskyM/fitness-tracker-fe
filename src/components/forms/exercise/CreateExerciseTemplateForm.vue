<template>
  <Modal :modal-id="'create-exerciseTemplate'" modal-class="max-w-2xl mx-5">
    <div class="space-y-6">
      <!-- Header -->
      <FormHeader
        :title="isEdit ? 'Edit Exercise' : 'Create New Exercise'"
        :subtitle="isEdit ? 'Update your custom exercise' : 'Add a custom exercise to your library'"
      />

      <!-- Exercise Image Selection -->
      <div class="space-y-3">
        <FormLabel for="exercise-image-upload" size="md">Exercise Image</FormLabel>
        <div class="flex items-center gap-6">
          <ExerciseImage
            :image-url="form.imageUrl"
            :name="form.name || 'New Exercise'"
            size="large"
          />
          <div class="flex-1">
            <FormLabel
              for="exercise-image-upload"
              class="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg cursor-pointer transition-colors"
              variant="inline"
            >
              <UploadImageIcon />
              Upload Image
              <AppInput
                id="exercise-image-upload"
                type="file"
                accept="image/*"
                class="sr-only"
                @change="handleFileChange"
              />
            </FormLabel>
            <p class="text-xs text-gray-400 mt-1">PNG, JPG up to 10MB</p>
          </div>
        </div>
      </div>

      <!-- Exercise Name -->
      <div class="space-y-2">
        <FormLabel for="exercise-name" size="md" required>Exercise Name</FormLabel>
        <AppInput
          id="exercise-name"
          v-model="form.name"
          type="text"
          placeholder="Enter exercise name"
          required
          size="md"
          variant="default"
          class="w-full"
        />
      </div>

      <!-- Exercise Description -->
      <div class="space-y-2">
        <FormLabel for="exercise-description" size="md">Description</FormLabel>
        <FormTextArea
          id="exercise-description"
          v-model="form.description"
          placeholder="Describe the exercise (optional)"
          size="md"
          variant="default"
          rows="3"
          class="w-full"
        />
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
        <AppButton
          class="flex-1"
          color="gray"
          variant="secondary"
          @click="modalStore.close('create-exerciseTemplate')"
        >
          Cancel
        </AppButton>
        <AppButton class="flex-1" color="blue" :disabled="!form.name.trim()" @click="handleSave">
          {{ isEdit ? 'Update Exercise' : 'Create Exercise' }}
        </AppButton>
      </div>
    </div>
  </Modal>
</template>

<script setup lang="ts">
import AppButton from '@/components/ui/base/AppButton.vue'
import { ref, watch, onMounted } from 'vue'
import ExerciseImage from '@/components/ui/domain/exercise/ExerciseImage.vue'
import Modal from '@/components/ui/interaction/Modal.vue'
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel.ts'
import type { MuscleGroup } from '@/models/MuscleGroupModel.ts'
import { useModalStore } from '@/stores/modalStore.ts'
import { MuscleGroupService } from '@/services/MuscleGroupService.ts'
import { ExerciseTemplateService } from '@/services/ExerciseTemplateService'
import FormHeader from '@/components/ui/form/FormHeader.vue'
import FormLabel from '@/components/ui/form/FormLabel.vue'
import AppInput from '@/components/ui/base/AppInput.vue'
import FormTextArea from '@/components/ui/form/FormTextArea.vue'
import UploadImageIcon from '@/components/icons/UploadImageIcon.vue'
import { handleAsync } from '@/utils/handleAsync'
interface Props {
  exercise?: ExerciseTemplate | null
  isEdit?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  exercise: null,
  isEdit: false,
})
const emits = defineEmits<{
  "push-exercise-template": [ExerciseTemplate]
}>()
const modalStore = useModalStore()

// Form state
const form = ref({
  name: '',
  description: '',
  imageUrl: '', // for URL input
  muscleGroups: [] as MuscleGroup[],
})

// Available muscle groups
const availableMuscles = ref<MuscleGroup[]>([])

// Load muscle groups on component mount
onMounted(async () => {
  try {
    availableMuscles.value = await new MuscleGroupService().getAll()
  } catch (error) {
    console.error('Error loading muscle groups:', error)
  }
})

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

const handleFileChange = (event: Event) => {
  const fileInput = event.target as HTMLInputElement
  const file = fileInput.files?.[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      form.value.imageUrl = (e.target?.result as string) || ''
    }
    reader.readAsDataURL(file)
  }
}

const handleSave = async () => {
  const exerciseTemplateService = new ExerciseTemplateService()
  const newExerciseTemplate: Partial<ExerciseTemplate> = {
    name: form.value.name,
    description: form.value.description,
    imageUrl: form.value.imageUrl,
    muscleGroups: form.value.muscleGroups,
    isCustom: true,
  }

  await handleAsync(
    async () => {
      const templateId = await exerciseTemplateService.add(newExerciseTemplate)
      
      const customTemplate: ExerciseTemplate = {
        id: Number(templateId),
        name: form.value.name,
        description: form.value.description ?? '',
        imageUrl: form.value.imageUrl ?? '',
        muscleGroups: form.value.muscleGroups,
        isCustom: true,
      }
      emits('push-exercise-template', customTemplate)
      modalStore.close('create-exerciseTemplate')
    },
    {
      successMessage: 'Exercise created successfully!',
      errorMessage: 'Failed to create exercise',
    },
  )
}
</script>
