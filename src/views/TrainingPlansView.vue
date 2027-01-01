<template>
  <div class="h-full flex flex-col">
    <!-- Main Content -->
    <div class="flex-1 flex flex-col overflow-y-auto">
      <AppInstall banner />

      <!-- Reorder Mode Header -->
      <ReorderHeader v-model:isReorderActive="isReorderMode" v-if="!isLoading" />

      <!-- Training Plan Cards -->
      <template v-if="isLoading">
        <TrainingPlanCardSkeleton v-for="n in 2" :key="n" />
      </template>
      <div v-if="!isLoading" class="flex-1 flex flex-col">
        <draggable
          v-model="trainingPlans"
          item-key="id"
          :disabled="!isReorderMode"
          ghost-class="ghost"
          chosen-class="chosen"
          drag-class="drag"
          tag="div"
          class="flex-1 flex flex-col space-y-6"
        >
          <template #item="{ element, index }">
            <div :key="element.id">
              <TrainingPlanCard
                v-model:training-plan="trainingPlans[index]"
                :is-reorder-mode="isReorderMode"
                @click="!isReorderMode && handleOpenTrainingPlan(element.id)"
                @reorder-mode="(enable: boolean) => (isReorderMode = enable)"
                @edit="openPlanForm(element)"
                @edit-days="setTrainingPlanToEdit(element.id)"
                @delete-training-plan="deleteTrainingPlan(element.id)"
              />
            </div>
          </template>
        </draggable>
      </div>

      <!-- Add Training Plan Button -->
      <AppButton
        v-if="!isLoading"
        variant="secondary"
        intent="default"
        :icon="PlusIcon"
        icon-position="left"
        @click="openPlanForm()"
        class="w-full text-sm mt-6"
      >
        Add Training Plan
      </AppButton>

      <EmptyState
        v-if="!isLoading && trainingPlans.length === 0"
        title="No training plans yet"
        description="Add your first training plan to get started"
        size="sm"
        variant="default"
      />
    </div>
  </div>

  <CreateTrainingPlanForm :plan="formPlan" @push-training-plan="pushTrainingPlan" />

  <ManageExerciseDaysForm
    :training-plan="trainingPlanToEdit"
    @exercise-days-updated="updateTrainingPlan"
  />

  <TrainingPlanDelete
    :training-plan-to-edit="trainingPlanToEdit"
    @pop-training-plan="popTrainingPlan"
  />
</template>

<script setup lang="ts">
import draggable from 'vuedraggable'
import AppInstall from '@/components/domain/announcements/AppInstall.vue'
import { PlusIcon } from '@/components/icons'
import { useModalStore } from '@/stores/modalStore'
import type { TrainingPlan } from '@/models/TrainingPlanModel'
import { TrainingPlanService } from '@/services/TrainingPlanService'
import AppButton from '@/components/ui/base/AppButton.vue'
import type { ExerciseDay } from '@/models/ExerciseDayModel'
import { handleAsync } from '@/utils/handleAsync'
// ===== COMPOSABLES & SERVICES =====
const router = useRouter()
const route = useRoute()
const modalStore = useModalStore()
const trainingPlanService = new TrainingPlanService()

// ===== REACTIVE STATE =====
// Use ref() for arrays that will be manipulated by external libraries like draggable
const trainingPlans = ref<TrainingPlan[]>([])
const isLoading = ref<boolean>(false)
const isReorderMode = ref<boolean>(false)
const formPlan = ref<TrainingPlan>()
const trainingPlanToEdit = ref<TrainingPlan | null>(null)
// ===== PROVIDE/INJECT =====
provide('trainingPlans', trainingPlans)

// ===== NAVIGATION METHODS =====
const handleOpenTrainingPlan = (trainingPlanId: number) => {
  router.push(`/training-plan/${trainingPlanId}`)
}

// ===== TRAINING PLAN MANAGEMENT =====
function openPlanForm(plan?: TrainingPlan): void {
  formPlan.value = plan
  modalStore.open('create-training-plan')
}

function updateTrainingPlan(trainingPlanId: number, days: ExerciseDay[]) {
  console.log('Forcing training plans update...', JSON.stringify(days, null, 2))
  const trainingPlan = trainingPlans.value.find((plan) => plan.id === trainingPlanId)
  if (trainingPlan) {
    trainingPlan.exerciseDays = days
  }
}

function pushTrainingPlan(newTrainingPlan: TrainingPlan) {
  trainingPlans.value.push(newTrainingPlan)
}

function popTrainingPlan(trainingPlanId: number) {
  const index = trainingPlans.value.findIndex((plan: TrainingPlan) => plan.id === trainingPlanId)
  if (index !== -1) {
    trainingPlans.value.splice(index, 1)
  }
  trainingPlanToEdit.value = null
}

function deleteTrainingPlan(trainingPlanId: number) {
  trainingPlanToEdit.value = trainingPlans.value.find((plan) => plan.id === trainingPlanId) || null
  modalStore.open('delete-training-plan')
}

function setTrainingPlanToEdit(trainingPlanId: number) {
  const trainingPlan = trainingPlans.value.find((plan) => plan.id === trainingPlanId)
  if (trainingPlan) {
    trainingPlanToEdit.value = trainingPlan
    modalStore.open('edit-exercise-days')
  }
}
// ===== WATCHERS =====
watch(
  () => route.params.id,
  async () => {
    await handleAsync(
      async () => {
        trainingPlans.value = await trainingPlanService.getAll()
      },
      {
        isLoading,
        errorMessage: 'Failed to load training plan',
      },
    )
  },
  { immediate: true },
)

watch(isReorderMode, async (newValue, oldValue) => {
  if (oldValue && !newValue) {
    console.log('Exiting reorder mode, saving new order...')
    console.log(
      'Current training plans order:',
      trainingPlans.value.map((p: TrainingPlan) => ({ id: p.id, name: p.name, order: p.order })),
    )

    // User just exited reorder mode - save the new order
    try {
      trainingPlans.value.forEach((plan: TrainingPlan, index: number) => {
        const newOrder = index + 1
        plan.order = newOrder
      })
      await trainingPlanService.updateBulk(trainingPlans.value)
    } catch (error) {
      console.error('Failed to save training plan order:', error)
    }
  }
})
</script>
<style scoped>
.ghost {
  opacity: 0.5;
  background: var(--surface-primary);
  border: 2px dashed var(--accent-primary);
}

.chosen {
  transform: scale(1.02);
  box-shadow: 0 10px 25px var(--shadow-color-accent);
}

.drag {
  transform: rotate(5deg);
  opacity: 0.8;
}
</style>
