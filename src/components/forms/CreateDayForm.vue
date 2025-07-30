<template>
    <Modal :is-open="show" @close="$emit('close')" modal-class="w-full max-w-md mx-4">
        <div class="space-y-6">
            <div>
                <h2 class="text-xl font-semibold text-white mb-2">Add New Day</h2>
                <p class="text-gray-400 text-sm">Add a new training day to your workout plan</p>
            </div>

            <form @submit.prevent="handleSubmit" class="space-y-4">
                <!-- Day Name Input -->
                <div>
                    <label for="dayName" class="block text-sm font-medium text-gray-300 mb-2">
                        Day Name *
                    </label>
                    <input v-model="dayName" type="text" id="dayName" required
                        class="w-full text-white bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="e.g., Push Day, Pull Day, Legs..." />
                </div>

                <!-- Form Actions -->
                <div class="flex gap-3 pt-4">
                    <button type="button" @click="$emit('close')"
                        class="flex-1 px-4 py-2 text-gray-400 bg-gray-700 hover:bg-gray-600 border border-gray-600 rounded-lg transition-colors">
                        Cancel
                    </button>
                    <button type="submit" :disabled="!dayName.trim()"
                        class="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors">
                        Add Day
                    </button>
                </div>
            </form>
        </div>
    </Modal>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import Modal from '@/components/ui/Modal.vue'
import { ExerciseDayService } from '@/services/ExerciseDayService'
import { DexieExerciseDayRepository } from '@/repositories/dexie/DexieExerciseDayRepository'
import type { ExerciseDay } from '@/models/ExerciseDayModel'
import { useRoute } from 'vue-router'

interface Props {
    show: boolean
}

interface Emits {
    close: []
    submit: [day: ExerciseDay]
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// Form state
const dayName = ref('')
const exerciseDayService = new ExerciseDayService(new DexieExerciseDayRepository())
const route = useRoute()
// Reset form when modal is opened
watch(() => props.show, (newShow) => {
    if (newShow) {
        dayName.value = ''
    }
})

const handleSubmit = async () => {
    if (!dayName.value.trim()) return
    const newDay = await exerciseDayService.create({
        name: dayName.value.trim(),
        order: 0,
        trainingPlanId: Number(route.params.id)
    })
    emit('submit', newDay)
}
</script>
