<template>
    <Modal :modal-id="'edit-exercise-days'" modal-class="max-w-2xl w-full mx-4">
        <div class="space-y-6">
            <!-- Header -->
            <div class="text-center">
                <h2 class="text-xl font-semibold text-white mb-2">Edit Exercise Days</h2>
                <p class="text-gray-400 text-sm">Reorder and rename days for "{{ trainingPlanName }}"</p>
            </div>

            <!-- Days List -->
            <div class="space-y-3">
                <draggable v-model="localDays" item-key="id" handle=".drag-handle" ghost-class="ghost"
                    chosen-class="chosen" drag-class="drag" class="space-y-3">
                    <template #item="{ element, index }">
                        <div
                            class="flex items-center gap-3 p-3 bg-gray-800/40 rounded-lg border border-gray-700/50 transition-all">
                            <!-- Drag Handle -->
                            <div
                                class="drag-handle cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-300">
                                <DragHandle />
                            </div>

                            <!-- Day Name Input -->
                            <input v-model="element.name"
                                class="flex-1 bg-gray-700 text-white rounded-lg px-3 py-2 border border-gray-600 focus:border-blue-500 focus:outline-none"
                                :placeholder="`Day ${index + 1}`" />

                            <!-- Exercise Count -->
                            <div class="text-sm text-gray-400">
                                {{ element.exercises.length }} exercises
                            </div>
                        </div>
                    </template>
                </draggable>
            </div>

            <!-- Empty State -->
            <div v-if="localDays.length === 0" class="text-center py-8">
                <div class="text-4xl mb-2 opacity-50">📅</div>
                <p class="text-gray-400">No exercise days found</p>
            </div>

            <!-- Actions -->
            <div class="flex gap-3 pt-4 border-t border-gray-700">
                <button @click="modalStore.close('edit-exercise-days')"
                    class="flex-1 px-4 py-2 text-gray-400 hover:text-white border border-gray-600 hover:border-gray-500 rounded-lg transition-colors">
                    Cancel
                </button>
                <button @click="handleSave"
                    class="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium">
                    Save Changes
                </button>
            </div>
        </div>
    </Modal>
</template>

<script setup lang="ts">
import draggable from 'vuedraggable'
import { ref, watch } from 'vue'
import type { ExerciseDay } from '@/models/ExerciseDayModel';
import Modal from '@/components/ui/Modal.vue'
import DragHandle from '@/components/ui/DragHandle.vue'
import { useModalStore } from '@/stores/modalStore';
import { ExerciseDayService } from '@/services/ExerciseDayService';
import { DexieExerciseDayRepository } from '@/repositories/dexie/DexieExerciseDayRepository';
interface Props {
    exerciseDays: ExerciseDay[]
    trainingPlanName: string
}

const props = defineProps<Props>()


const modalStore = useModalStore()
// Local copy of exercise days for dragging
const localDays = ref<ExerciseDay[]>([])

// Watch for changes in props and update local copy
watch(() => props.exerciseDays, (newDays) => {
    localDays.value = [...newDays]
}, { immediate: true })


const handleSave = () => {
    // Update order property based on new positions
    const updatedDays = localDays.value.map((day, index) => ({
        ...day,
        order: index
    }))
    const exerciseDayService = new ExerciseDayService(new DexieExerciseDayRepository())
    exerciseDayService.update(updatedDays).then(() => {
        modalStore.close('edit-exercise-days')
    }).catch(error => {
        console.error('Failed to save exercise days:', error)
    })
}
</script>

<style scoped>
.ghost {
    opacity: 0.5;
    background: #374151;
    border: 2px dashed #3b82f6;
}

.chosen {
    transform: scale(1.02);
    box-shadow: 0 5px 15px rgba(59, 130, 246, 0.3);
}

.drag {
    transform: rotate(2deg);
    opacity: 0.8;
}
</style>
