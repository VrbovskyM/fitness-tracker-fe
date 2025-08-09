<template>
  <Modal modal-id="create-day" modal-class="w-full max-w-md mx-4">
    <div class="space-y-6">
      <div>
        <h2 class="text-xl font-semibold text-white mb-2">Add New Day</h2>
        <p class="text-gray-400 text-sm">Add a new training day to your workout plan</p>
      </div>

      <form class="space-y-4">
        <!-- Day Name Input -->
        <div>
          <label for="dayName" class="block text-sm font-medium text-gray-300 mb-2">
            Day Name *
          </label>
          <input
            v-model="dayName"
            type="text"
            id="dayName"
            required
            class="w-full text-white bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., Push Day, Pull Day, Legs..."
          />
        </div>

        <!-- Form Actions -->
        <div class="flex gap-3 pt-4">
          <button
            type="button"
            @click="modalStore.close('create-day')"
            class="flex-1 px-4 py-2 text-gray-400 bg-gray-700 hover:bg-gray-600 border border-gray-600 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            @click.prevent="createDay()"
            class="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
          >
            Add Day
          </button>
        </div>
      </form>
    </div>
  </Modal>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import Modal from '@/components/ui/Modal.vue'
import { useModalStore } from '@/stores/modalStore'
import { useFlashStore } from '@/stores/flashStore'
import { ExerciseDayService } from '@/services/ExerciseDayService'
import { DexieExerciseDayRepository } from '@/repositories/dexie/DexieExerciseDayRepository'
import type { ExerciseDay } from '@/models/ExerciseDayModel'
import { useDaySelection } from '@/composables/useDaySelection'
// ===== COMPOSABLES & SERVICES =====
const route = useRoute()
const modalStore = useModalStore()
const flashStore = useFlashStore()
const exerciseDayService = new ExerciseDayService(new DexieExerciseDayRepository())
const { selectDay, isActiveDay } = useDaySelection()
// ===== PROPS & EMITS =====
interface Props {
  exerciseDays: ExerciseDay[]
}

interface Emits {
  close: []
  'add-day': [day: ExerciseDay]
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// ===== REACTIVE STATE =====
const dayName = ref('')

// ===== FORM METHODS =====
const createDay = async () => {
  if (!dayName.value.trim()) return

  try {
    const day: ExerciseDay = await exerciseDayService.create({
      name: dayName.value.trim(),
      order: props.exerciseDays.length + 1,
      trainingPlanId: Number(route.params.id),
    })

    dayName.value = ''
    selectDay(day.id) // Select the newly created day
    flashStore.success('Day added successfully!')
    emit('add-day', day)
  } catch (error) {
    flashStore.error('Failed to add day.')
  }
}
</script>
