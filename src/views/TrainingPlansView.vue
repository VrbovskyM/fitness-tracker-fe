<template>
    <div class="h-full flex flex-col">
        <!-- Main Content -->
        <div class="flex-1 flex flex-col overflow-y-auto px-5 py-6">

            <!-- Loading Skeletons -->
            <div v-if="isLoading">
                <div v-for="i in 3" :key="i" class="bg-gray-800 rounded-2xl h-36 animate-pulse mb-6" />
            </div>

            <!-- Reorder Mode Header -->
            <ReorderHeader v-model="isReorderMode" v-if="!isLoading" title="Reorder Mode"
                description="Drag and drop training plans to reorder them" />

            <!-- Training Plan Cards -->
            <div v-if="!isLoading" class="flex-1 flex flex-col">
                <draggable v-model="trainingPlans" item-key="id" :disabled="!isReorderMode" ghost-class="ghost"
                    chosen-class="chosen" drag-class="drag" tag="div" class="flex-1 flex flex-col space-y-6">
                    <template #item="{ element }">
                        <div :key="element.id">
                            <TrainingPlanCard :training-plan="element" :is-reorder-mode="isReorderMode"
                                @click="!isReorderMode && handleOpenTrainingPlan(element.id)"
                                @reorder-mode="(enable: boolean) => isReorderMode = enable" />
                        </div>
                    </template>
                </draggable>
            </div>

            <!-- Add Training Plan Button -->
            <button @click="showCreateForm = true" :class="[
                'w-full px-4 py-3 rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2 mt-6',
                getSecondaryButtonColors('purple')
            ]">
                <PlusIcon class-name="w-4 h-4" />
                Add Training Plan
            </button>

            <!-- Empty State -->
            <div v-if="!isLoading && trainingPlans.length === 0" class="text-center py-16">
                <div class="text-6xl mb-4 opacity-50">💪</div>
                <h3 class="text-lg font-semibold text-gray-400 mb-2">No trainingPlans yet</h3>
                <p class="text-gray-500 text-sm">Create your first workout to get started</p>
            </div>
        </div>
    </div>

    <!-- Create Training Plan Modal -->
    <CreateTrainingPlanForm :show="showCreateForm" @close="handleCloseCreateForm" />
</template>

<script setup lang="ts">
import { ref, onMounted, watch, provide } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import draggable from 'vuedraggable'
import TrainingPlanCard from '@/components/trainingPlan/TrainingPlanCard.vue'
import ReorderHeader from '@/components/ui/ReorderHeader.vue'
import CreateTrainingPlanForm from '@/components/forms/CreateTrainingPlanForm.vue'
import { PlusIcon } from '@/components/icons'
import { useTheme } from '@/composables/useTheme'
import { mockData } from '@/mocks'
import type { TrainingPlan } from '@/models/TrainingPlanModel';
import type { ExerciseDay } from '@/models/ExerciseDayModel';
import { TrainingPlanService } from '@/services/TrainingPlanService'
import { DexieTrainingPlanRepository } from '@/repositories/dexie/DexieTrainingPlanRepository'

const router = useRouter()
const route = useRoute()
const { getSecondaryButtonColors } = useTheme()

// State
const trainingPlans = ref<(TrainingPlan)[]>([])
const isLoading = ref<boolean>(false)
const showCreateForm = ref<boolean>(false)
const isReorderMode = ref<boolean>(false)
const trainingPlanService = new TrainingPlanService(new DexieTrainingPlanRepository())

provide('pushNewTrainingPlan', pushNewTrainingPlan)

// Methods
const handleOpenTrainingPlan = (trainingPlanId: number) => {
    router.push(`/training-plan/${trainingPlanId}`)
}

watch(() => route.params.id, fetchData, { immediate: true })
async function fetchData() {
    isLoading.value = true
    try {
        const plans = await trainingPlanService.getAll()
        // Temporarily add empty exercise days for display until we implement the full solution
        trainingPlans.value = plans.map(plan => ({
            ...plan,
        }))
    } catch (error) {
        console.error('Error fetching training plans:', error)
    } finally {
        isLoading.value = false
    }
}
const handleCloseCreateForm = () => {
    showCreateForm.value = false
    // Form reset is now handled by the CreateTrainingPlanForm component
}
function pushNewTrainingPlan(newTrainingPlan: TrainingPlan) {
    trainingPlans.value.push(newTrainingPlan)
}

onMounted( () => {
    const idk = 5;

})
</script>
<style scoped>
.ghost {
    opacity: 0.5;
    background: #1f2937;
    border: 2px dashed #3b82f6;
}

.chosen {
    transform: scale(1.02);
    box-shadow: 0 10px 25px rgba(59, 130, 246, 0.3);
}

.drag {
    transform: rotate(5deg);
    opacity: 0.8;
}
</style>