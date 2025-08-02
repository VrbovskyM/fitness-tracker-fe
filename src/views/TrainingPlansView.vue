<template>
    <div class="h-full flex flex-col">
        <!-- Main Content -->
        <div class="flex-1 flex flex-col overflow-y-auto px-5 py-6">

            <!-- Loading Skeletons -->
            <div v-if="isLoading">
                <div v-for="i in 3" :key="i" class="bg-gray-800 rounded-2xl h-36 animate-pulse mb-6" />
            </div>

            <!-- Reorder Mode Header -->
            <ReorderHeader v-model:isReorderActive="isReorderMode" v-if="!isLoading" />

            <!-- Training Plan Cards -->
            <div v-if="!isLoading" class="flex-1 flex flex-col">
                <draggable v-model="trainingPlans" item-key="id" :disabled="!isReorderMode" ghost-class="ghost"
                    chosen-class="chosen" drag-class="drag" tag="div" class="flex-1 flex flex-col space-y-6">
                    <template #item="{ element, index }">
                        <div :key="element.id">
                            <TrainingPlanCard v-model:training-plan="trainingPlans[index]" :is-reorder-mode="isReorderMode"
                                @click="!isReorderMode && handleOpenTrainingPlan(element.id)"
                                @reorder-mode="(enable: boolean) => isReorderMode = enable" 
                                @remove="removeTrainingPlan(element.id)" />
                        </div>
                    </template>
                </draggable>
            </div>

            <!-- Add Training Plan Button -->
            <button @click="modalStore.open('create-training-plan')" :class="[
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
    <CreateTrainingPlanForm @add="addTrainingPlan" />
</template>

<script setup lang="ts">
import { ref, watch, provide } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import draggable from 'vuedraggable'
import TrainingPlanCard from '@/components/trainingPlan/TrainingPlanCard.vue'
import ReorderHeader from '@/components/ui/ReorderHeader.vue'
import CreateTrainingPlanForm from '@/components/forms/CreateTrainingPlanForm.vue'
import { PlusIcon } from '@/components/icons'
import { useTheme } from '@/composables/useTheme'
import { useModalStore } from '@/stores/modalStore'
import type { TrainingPlan } from '@/models/TrainingPlanModel'
import { TrainingPlanService } from '@/services/TrainingPlanService'
import { DexieTrainingPlanRepository } from '@/repositories/dexie/DexieTrainingPlanRepository'

// ===== COMPOSABLES & SERVICES =====
const router = useRouter()
const route = useRoute()
const { getSecondaryButtonColors } = useTheme()
const modalStore = useModalStore()
const trainingPlanService = new TrainingPlanService(new DexieTrainingPlanRepository())

// ===== REACTIVE STATE =====
// Use ref() for arrays that will be manipulated by external libraries like draggable
const trainingPlans = ref<TrainingPlan[]>([])
const isLoading = ref<boolean>(false)
const isReorderMode = ref<boolean>(false)

// ===== PROVIDE/INJECT =====
provide('trainingPlans', trainingPlans)

// ===== NAVIGATION METHODS =====
const handleOpenTrainingPlan = (trainingPlanId: number) => {
    router.push(`/training-plan/${trainingPlanId}`)
}

// ===== DATA FETCHING =====
async function fetchData() {
    isLoading.value = true
    try {
        trainingPlans.value = await trainingPlanService.getAll()
    } catch (error) {
        console.error('Error fetching training plans:', error)
    } finally {
        isLoading.value = false
    }
}

// ===== TRAINING PLAN MANAGEMENT =====
function addTrainingPlan(newTrainingPlan: TrainingPlan) {
    // With ref(), need to use .value
    trainingPlans.value.push(newTrainingPlan)
}

function removeTrainingPlan(trainingPlanId: number) {
    const index = trainingPlans.value.findIndex((plan: TrainingPlan) => plan.id === trainingPlanId)
    if (index !== -1) {
        trainingPlans.value.splice(index, 1)
    }
}

// ===== WATCHERS =====
watch(() => route.params.id, fetchData, { immediate: true })

// Watch for reorder mode changes - save order when exiting reorder mode
watch(isReorderMode, async (newValue, oldValue) => {
    if (oldValue && !newValue) {
        console.log('Exiting reorder mode, saving new order...')
        console.log('Current training plans order:', trainingPlans.value.map((p: TrainingPlan) => ({ id: p.id, name: p.name, order: p.order })))
        
        // User just exited reorder mode - save the new order
        try {
            trainingPlans.value.forEach((plan: TrainingPlan, index: number) => {
                const newOrder = index + 1
                console.log(`Updating plan ${plan.name}: order ${plan.order} -> ${newOrder}`)
                plan.order = newOrder
            })
            
            console.log('Calling updateBulk with:', trainingPlans.value.map((p: TrainingPlan) => ({ id: p.id, name: p.name, order: p.order })))
            await trainingPlanService.updateBulk(trainingPlans.value)
            console.log('Order saved successfully!')
        } catch (error) {
            console.error('Failed to save training plan order:', error)
        }
    }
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