<template>
    <Modal :is-open="show" @close="$emit('close')" modal-class="w-full max-w-md mx-4">
        <div class="space-y-6">
            <div>
                <h2 class="text-xl font-semibold text-white mb-2">Create Training Plan</h2>
                <p class="text-gray-400 text-sm">Add a new training plan to organize your workouts</p>
            </div>

            <form @submit.prevent="handleSubmit" class="space-y-4">
                <!-- Name Input -->
                <div>
                    <label for="planName" class="block text-sm font-medium text-gray-300 mb-2">
                        Training Plan Name *
                    </label>
                    <input v-model="formData.name" type="text" id="planName" required
                        class="w-full text-white bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="e.g., Upper Body Strength" />
                </div>

                <!-- Note Input -->
                <div>
                    <label for="planNote" class="block text-sm font-medium text-gray-300 mb-2">
                        Description
                    </label>
                    <textarea v-model="formData.note" id="planNote" rows="3"
                        class="w-full text-white bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                        placeholder="Brief description of this training plan..."></textarea>
                </div>

                <!-- Form Actions -->
                <div class="flex gap-3 pt-4">
                    <button type="button" @click="$emit('close')"
                        class="flex-1 px-4 py-2 text-gray-400 bg-gray-700 hover:bg-gray-600 border border-gray-600 rounded-lg transition-colors">
                        Cancel
                    </button>
                    <button type="submit" :disabled="!formData.name.trim()"
                        class="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors">
                        Create Plan
                    </button>
                </div>
            </form>
        </div>
    </Modal>
</template>

<script setup lang="ts">
import { ref, watch, inject } from 'vue'
import Modal from '@/components/ui/Modal.vue'
import { TrainingPlanService } from '@/services/TrainingPlanService'
import { DexieTrainingPlanRepository } from '@/repositories/dexie/DexieTrainingPlanRepository'
import type { TrainingPlan } from '@/models/TrainingPlanModel'
import type { ExerciseDay } from '@/models/ExerciseDayModel'

interface Props {
    show: boolean
}

interface FormData {
    name: string
    note: string
}

interface Emits {
    close: []
    created: [trainingPlan: TrainingPlan & { exerciseDays: ExerciseDay[] }]
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const trainingPlanService = new TrainingPlanService(new DexieTrainingPlanRepository())
// Form state
const formData = ref<FormData>({
    name: '',
    note: ''
})
const pushNewTrainingPlan = inject('pushNewTrainingPlan') as (newTrainingPlan: TrainingPlan) => void

// Reset form when modal is opened
watch(() => props.show, (newShow) => {
    if (newShow) {
        formData.value = {
            name: '',
            note: ''
        }
    }
})

const handleSubmit = async () => {
    if (!formData.value.name.trim()) return

    try {
        const trainingPlan = await trainingPlanService.create(formData.value)

        pushNewTrainingPlan(trainingPlan)
    } catch (error) {
        console.error('Error creating training plan:', error)
        // You might want to show an error message to the user here
    }
}
</script>
