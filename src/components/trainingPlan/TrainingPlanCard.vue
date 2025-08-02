<template>
    <div v-bind="$attrs" style="margin-bottom: 1.5rem;" :class="[
        'border border-gray-700 rounded-2xl p-5 hover:border-blue-500/50 transition-all duration-300 touch-auto select-none',
        props.class,
        {
            '!border-blue-500 !shadow-blue-500/20': isEditing,
            'cursor-pointer hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-500/10': !isReorderMode,
            'cursor-grab': isReorderMode && !isEditing,
            'cursor-grabbing': isReorderMode && !isEditing
        }
    ]" @click="!isEditing && !isReorderMode && $emit('click')">
        <div class="flex justify-between items-start mb-3">
            <!-- Drag Handle (only visible in reorder mode) -->
            <div v-if="isReorderMode" class="drag-handle text-gray-400 hover:text-gray-300 mr-3 mt-1 cursor-grab">
                <DragHandle />
            </div>

            <div class="flex-1">
                <!-- Training Plan Name - Editable -->
                <input v-if="isEditing" v-model="editName" @click.stop @keydown.enter="handleSave"
                    @keydown.escape="isEditing = false"
                    class="w-full text-lg font-semibold text-white bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Training plan name" />
                <h3 v-else class="text-lg font-semibold text-white mb-1">{{ trainingPlan.name }} order {{ trainingPlan.order }}</h3>
            </div>

            <!-- Menu Button (only show when not editing) -->
            <button v-if="!isEditing" ref="menuButton" @click.stop="showMenu = !showMenu"
                class="text-gray-400 hover:text-gray-300 p-1 rounded-lg hover:bg-gray-700 transition-colors h-8 ml-2">
                ⋯
            </button>

            <!-- Edit Actions (only show when editing) -->
            <div v-if="isEditing" class="flex gap-2 ml-2">
                <button @click.stop="handleSave"
                    class="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-colors">
                    Save
                </button>
                <button @click.stop="isEditing = false"
                    class="px-3 py-1 bg-gray-600 hover:bg-gray-700 text-white text-sm rounded-lg transition-colors">
                    Cancel
                </button>
            </div>

            <!-- Dropdown Menu -->
            <PopupMenu :show="showMenu" :trigger-element="menuButton" position="bottom-right" @close="showMenu = false">
                <PopupItem label="Edit" @click="handleEditTrainingPlan">
                    <template #icon>
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                    </template>
                </PopupItem>

                <PopupItem label="Reorder" @click="reorderPlans">
                    <template #icon>
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                        </svg>
                    </template>
                </PopupItem>

                <PopupItem label="Edit Exercise Days" @click="modalStore.open('edit-exercise-days'); showMenu = false">
                    <template #icon>
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                    </template>
                </PopupItem>

                <PopupDivider />

                <PopupItem label="Delete Training Plan" variant="danger" @click="removeTrainingPlan(); showMenu = false">
                    <template #icon>
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                    </template>
                </PopupItem>
            </PopupMenu>
        </div>

        <!-- Note - Editable -->
        <textarea v-if="isEditing" v-model="editNote" @click.stop @keydown.escape="isEditing = false"
            class="w-full text-gray-400 text-sm bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 mb-4 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Training plan description..." rows="3"></textarea>
        <p v-else class="text-gray-400 text-sm mb-4 leading-relaxed">
            {{ trainingPlan.note || 'No description available' }}
        </p>

        <!-- Stats -->
        <div class="flex justify-between items-center pt-3 border-t border-gray-700">
            <div class="flex items-center gap-2">
                <div class="text-sm font-medium text-purple-400">{{ (trainingPlan.exerciseDays || []).length }} Days
                </div>
                <div class="w-1 h-1 bg-gray-600 rounded-full"></div>
                <div class="text-sm font-medium text-blue-400">{{(trainingPlan.exerciseDays || []).flatMap(day =>
                    day.exercises || []).length
                    }} Exercises</div>
            </div>
        </div>
    </div>

    <!-- Edit Exercise Days Modal -->
    <EditExerciseDaysModal :exercise-days="trainingPlan.exerciseDays || []"
        :training-plan-name="trainingPlan.name"/>
</template>

<script setup lang="ts">
import {  ref } from 'vue'
import type { TrainingPlan } from '@/models/TrainingPlanModel';
import PopupMenu from '@/components/ui/PopupMenu.vue'
import PopupItem from '@/components/ui/PopupItem.vue'
import PopupDivider from '@/components/ui/PopupDivider.vue'
import EditExerciseDaysModal from '@/components/forms/EditExerciseDaysModal.vue'
import DragHandle from '@/components/ui/DragHandle.vue'
import { TrainingPlanService } from '@/services/TrainingPlanService';
import { DexieTrainingPlanRepository } from '@/repositories/dexie/DexieTrainingPlanRepository';
import { useModalStore } from '@/stores/modalStore';
import { useFlashStore } from '@/stores/flashStore';

// ===== COMPONENT OPTIONS =====
defineOptions({
    inheritAttrs: false
})

// ===== TYPES & INTERFACES =====
interface Props {
    isReorderMode?: boolean
    class?: string
}

// ===== PROPS & MODELS =====
const trainingPlan = defineModel('trainingPlan', {
    type: Object as () => TrainingPlan,
    required: true
})
const props = defineProps<Props>()

// ===== EMITS =====
const emit = defineEmits<{
    click: []
    edit: []
    remove: [trainingPlanId: string | number]
    save: [updatedPlan: Partial<TrainingPlan>]
    'reorder-mode': [enable: boolean]
    'edit-days': [trainingPlan: TrainingPlan]
}>()

// ===== COMPOSABLES & SERVICES =====
const modalStore = useModalStore()
const flashStore = useFlashStore()
const trainingPlanService = new TrainingPlanService(new DexieTrainingPlanRepository())

// ===== REACTIVE STATE =====
// UI State
const showMenu = ref<boolean>(false)
const isEditing = ref<boolean>(false)

// Form State
const editName = ref<string>('')
const editNote = ref<string>('')

// Template Refs
const menuButton = ref<HTMLElement | null>(null)

// ===== EDIT METHODS =====
const handleEditTrainingPlan = () => {
    // Initialize edit state with current values
    editName.value = trainingPlan.value.name
    editNote.value = trainingPlan.value.note || ''

    // Enter edit mode
    isEditing.value = true
    showMenu.value = false
}

const handleSave = async () => {
    try {
        // Validate inputs
        if (!editName.value.trim()) {
            flashStore.error('Training plan name is required')
            return
        }

        await trainingPlanService.update({
            id: trainingPlan.value.id,
            name: editName.value.trim(),
            note: editNote.value.trim()
        })
        
        trainingPlan.value.name = editName.value.trim()
        trainingPlan.value.note = editNote.value.trim()
        isEditing.value = false
        
        flashStore.success('Training plan updated successfully')
    } catch (error) {
        console.error('Failed to update training plan:', error)
        flashStore.error('Failed to update training plan')
    }
}

// ===== ACTION METHODS =====
const reorderPlans = () => {
    emit('reorder-mode', true)
    showMenu.value = false
}

const removeTrainingPlan = async () => {
    if (trainingPlan.value.id === undefined) {
        return
    }

    try {
        await trainingPlanService.delete(trainingPlan.value.id)
        emit('remove', trainingPlan.value.id)
        flashStore.success('Training plan deleted successfully')
    } catch (error) {
        console.error('Failed to delete training plan:', error)
        flashStore.error('Failed to delete training plan')
    }
}

</script>