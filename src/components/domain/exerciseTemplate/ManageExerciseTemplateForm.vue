<template>
  <Modal
    :modal-id="modalId ? modalId : 'create-exerciseTemplate'"
    modal-class="sm:max-w-2xl w-full mx-5"
  >
    <div class="space-y-6 w-full">
      <!-- Header -->
      <FormHeader
        :title="exerciseTemplate ? 'Edit Exercise' : 'Create New Exercise'"
        :subtitle="
          exerciseTemplate
            ? 'Update your custom exerciseTemplate'
            : 'Add a custom exerciseTemplate to your library'
        "
      />

      <!-- Exercise Image Selection -->
      <div class="space-y-3">
        <FormLabel for="exerciseTemplate-image-upload" size="md">Exercise Image</FormLabel>
        <div class="flex items-center gap-6">
          <ExerciseImage :gifUrl="form.gifUrl" :name="form.name || 'New Exercise'" size="large" />
          <div class="flex-1">
            <FormLabel
              for="exerciseTemplate-image-upload"
              class="inline-flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-hover text-on-accent text-sm font-medium rounded-md cursor-pointer transition-colors"
              variant="inline"
            >
              <UploadImageIcon />
              Upload Image
              <AppInput
                id="exerciseTemplate-image-upload"
                type="file"
                accept="image/*"
                class="sr-only"
                @change="handleFileChange"
              />
            </FormLabel>
            <p class="text-xs text-muted mt-1">PNG, JPG up to 1MB</p>
          </div>
        </div>
      </div>

      <!-- Exercise Name -->
      <div class="space-y-2">
        <FormLabel for="exerciseTemplate-name" size="md" required>Exercise Name</FormLabel>
        <AppInput
          id="exerciseTemplate-name"
          v-model="form.name"
          type="text"
          placeholder="Enter exercise template name"
          required
          size="md"
          background="main-50"
          class="w-full"
        />
      </div>

      <!-- Exercise Instructions -->
      <div class="space-y-2">
        <FormLabel for="exerciseTemplate-instructions" size="md">Instructions</FormLabel>
        <AppTextarea
          id="exerciseTemplate-instructions"
          v-model="form.instructions"
          placeholder="Describe the exercise template (optional)"
          size="md"
          background="main-50"
          :rows="3"
          class="w-full"
        />
      </div>

      <BodyPartFilter
        :exerciseTemplate="exerciseTemplate"
        @body-part-change="(bodyParts) => (form.bodyParts = bodyParts.map((b) => b.name as string))"
      />
      <TargetMuscleFilter
        :exerciseTemplate="exerciseTemplate"
        @target-muscle-change="
          (targetMuscles) => (form.targetMuscles = [...targetMuscles.map((m) => m.name)])
        "
      />
      <SecondaryMuscleFilter
        :exerciseTemplate="exerciseTemplate"
        @secondary-muscle-change="
          (secondaryMuscles) => (form.secondaryMuscles = [...secondaryMuscles.map((m) => m.name)])
        "
      />
      <EquipmentFilter
        :exerciseTemplate="exerciseTemplate"
        @equipment-change="(equipments) => (form.equipments = [...equipments.map((e) => e.name)])"
      />
      <!-- Action Buttons -->
      <div class="flex gap-3 pt-4">
        <AppButton
          class="flex-1"
          variant="secondary"
          intent="neutral"
          @click="modalStore.close(modalId ? modalId : 'create-exerciseTemplate')"
        >
          Cancel
        </AppButton>
        <AppButton
          class="flex-1"
          variant="primary"
          intent="default"
          :disabled="!form.name.trim()"
          @click="handleSave"
        >
          {{ exerciseTemplate ? 'Update' : 'Create' }}
        </AppButton>
      </div>
    </div>
  </Modal>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { ref, watch, onMounted } from 'vue'
import AppButton from '@/components/ui/base/AppButton.vue'
import AppInput from '@/components/ui/base/AppInput.vue'
import AppTextarea from '@/components/ui/base/AppTextarea.vue'
import ExerciseImage from '@/components/domain/exercise/ExerciseImage.vue'
import Modal from '@/components/ui/interaction/Modal.vue'
import FormHeader from '@/components/ui/form/FormHeader.vue'
import FormLabel from '@/components/ui/form/FormLabel.vue'
import UploadImageIcon from '@/components/icons/UploadImageIcon.vue'
import BodyPartFilter from '@/components/domain/filters/BodyPartFilter.vue'
import TargetMuscleFilter from '@/components/domain/filters/TargetMuscleFilter.vue'
import SecondaryMuscleFilter from '@/components/domain/filters/SecondaryMuscleFilter.vue'
import EquipmentFilter from '@/components/domain/filters/EquipmentFilter.vue'
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel.ts'
import type { Muscle } from '@/models/MuscleModel.ts'
import type { BodyPart } from '@/models/BodyPartModel.ts'
import type { Equipment } from '@/models/EquipmentModel.ts'
import { useModalStore } from '@/stores/modalStore.ts'
import { MuscleService } from '@/services/MuscleService.ts'
import { ExerciseTemplateService } from '@/services/ExerciseTemplateService.ts'
import { handleAsync } from '@/utils/handleAsync.ts'

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  exerciseTemplate?: ExerciseTemplate | null
  modalId?: string
}

// ======================
// PROPS
// ======================
const props = withDefaults(defineProps<Props>(), {
  exerciseTemplate: null,
})

// ======================
// EMITS
// ======================
const emits = defineEmits<{
  'push-exercise-template': [ExerciseTemplate]
  'secondary-muscle-change': [Muscle[]]
  'target-muscle-change': [Muscle[]]
  'body-part-change': [BodyPart[]]
  'equipment-change': [Equipment[]]
}>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const modalStore = useModalStore()

// ======================
// REACTIVE STATE
// ======================
const form = ref({
  name: '',
  instructions: '',
  gifUrl: '',
  targetMuscles: [] as string[],
  secondaryMuscles: [] as string[],
  equipments: [] as string[],
  bodyParts: [] as string[],
})
const availableMuscles = ref<Muscle[]>([])

// ======================
// LIFECYCLE HOOKS
// ======================
onMounted(async () => {
  try {
    availableMuscles.value = await new MuscleService().getAll()
  } catch (error) {
    console.error('Error loading muscle groups:', error)
  }
})

// ======================
// WATCHERS
// ======================
watch(
  () => props.exerciseTemplate?.id,
  (id) => {
    if (!id) return
    const exerciseTemplate = props.exerciseTemplate!
    let instructions = exerciseTemplate.instructions || ''
    if (Array.isArray(instructions)) {
      instructions = instructions.join('\n')
    }
    form.value = {
      name: exerciseTemplate.name || '',
      instructions,
      gifUrl: exerciseTemplate.gifUrl || '',
      targetMuscles: exerciseTemplate.targetMuscles || [],
      secondaryMuscles: exerciseTemplate.secondaryMuscles || [],
      equipments: exerciseTemplate.equipments || [],
      bodyParts: exerciseTemplate.bodyParts || [],
    }
  },
  { immediate: true },
)

// ======================
// METHODS
// ======================
const handleFileChange = (event: Event) => {
  const fileInput = event.target as HTMLInputElement
  const file = fileInput.files?.[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      form.value.gifUrl = (e.target?.result as string) || ''
    }
    reader.readAsDataURL(file)
  }
}

const handleSave = async () => {
  const exerciseTemplateService = new ExerciseTemplateService()
  let newExerciseTemplate: Partial<ExerciseTemplate> = {
    ...form.value,
    isCustom: true,
  }
  if (props.exerciseTemplate) {
    await handleAsync(
      async () => {
        newExerciseTemplate.id = props.exerciseTemplate?.id
        newExerciseTemplate = JSON.parse(
          JSON.stringify({
            ...newExerciseTemplate,
          }),
        )
        await exerciseTemplateService.update(newExerciseTemplate)

        const customTemplate: ExerciseTemplate = {
          id: props.exerciseTemplate?.id as number,
          name: form.value.name,
          instructions: form.value.instructions ?? '',
          gifUrl: form.value.gifUrl ?? '',
          targetMuscles: form.value.targetMuscles,
          secondaryMuscles: form.value.secondaryMuscles,
          equipments: form.value.equipments,
          bodyParts: form.value.bodyParts,
          isCustom: true,
        }
        emits('push-exercise-template', customTemplate)
        modalStore.close('create-exerciseTemplate')
      },
      {
        successMessage: 'Exercise updated successfully!',
        errorMessage: 'Failed to update exerciseTemplate',
      },
    )
  } else {
    await handleAsync(
      async () => {
        const templateId = await exerciseTemplateService.add(newExerciseTemplate)

        const customTemplate: ExerciseTemplate = {
          id: Number(templateId),
          name: form.value.name,
          instructions: form.value.instructions ?? '',
          gifUrl: form.value.gifUrl ?? '',
          targetMuscles: form.value.targetMuscles,
          secondaryMuscles: form.value.secondaryMuscles,
          equipments: form.value.equipments,
          bodyParts: form.value.bodyParts,
          isCustom: true,
        }
        emits('push-exercise-template', customTemplate)
        modalStore.close('create-exerciseTemplate')
      },
      {
        successMessage: 'Exercise created successfully!',
        errorMessage: 'Failed to create exerciseTemplate',
      },
    )
  }
  form.value = {
    name: '',
    instructions: '',
    gifUrl: '',
    targetMuscles: [],
    secondaryMuscles: [],
    equipments: [],
    bodyParts: [],
  }
}
</script>
