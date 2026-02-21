<template>
  <div
    class="flex items-center gap-2 bg-gradient-to-br from-gray-800/60 to-gray-800/30 rounded-md border border-gray-700/30 shadow-sm hover:shadow-md transition-all duration-300 hover:border-gray-600/50"
    :class="editSet ? 'p-2 mb-1.5' : trackVisibility ? 'p-2 mb-1.5' : 'p-2 py-1 mb-1'"
  >
    <!-- Main content in single row -->
    <div class="flex-1 flex flex-col min-w-0">
      <div
        class="flex items-center transition-all duration-300 ease-in-out min-w-0"
        :class="editSet ? 'gap-2 mb-1.5' : trackVisibility ? 'gap-2 mb-1.5' : 'gap-2 mb-0'"
      >
        <!-- Set name - editable or display -->
        <div class="flex items-center gap-1.5 flex-1 min-w-0 overflow-hidden">
          <div
            class="w-1.5 h-1.5 rounded-full"
            :class="editSet ? 'bg-purple-400' : 'bg-blue-400'"
          ></div>

          <!-- Editable set name -->
          <input
            v-if="editSet"
            v-model="localData.setName"
            class="flex-1 w-15 bg-gray-900/50 text-white text-sm font-medium px-2 py-1 rounded-lg border border-gray-600/50 focus:border-purple-400 focus:outline-none transition-all"
            :class="editSet ? 'focus:border-purple-400' : 'focus:border-blue-400'"
            placeholder="Set name"
          />

          <!-- Display set name with history icon -->
          <div v-else class="flex items-center gap-1.5 flex-1 min-w-0 overflow-hidden">
            <span
              class="flex-1 font-medium text-white text-sm truncate cursor-pointer hover:text-blue-300 transition-colors"
              @click="emits('toggle-track')"
              >{{ track.name }}</span
            >
            <!-- History icon - always visible in display mode -->
            <button
              @click="modalStore.toggle(`progress-data-history-${props.track.id}`)"
              class="p-1 rounded-full hover:bg-gray-700/50 transition-colors group flex-shrink-0"
              title="View history"
            >
              <HistoryIcon class="text-gray-400 group-hover:text-blue-400 transition-colors" />
            </button>
          </div>
        </div>

        <!-- Weight input -->
        <div
          class="transition-all duration-300 ease-in-out"
          :class="
            editSet ? 'w-22 opacity-100' : trackVisibility ? 'w-22 opacity-100' : 'w-0 opacity-0'
          "
        >
          <div class="relative w-22">
            <input
              type="number"
              v-model="localData.progressData.weight"
              inputmode="decimal"
              class="w-full bg-gray-900/50 text-white text-md font-medium pl-1 pr-5 pt-0.5 rounded-md border border-gray-600/50 focus:outline-none text-center transition-all no-spinner"
              :class="editSet ? 'focus:border-purple-400' : 'focus:border-blue-400'"
              placeholder="0"
              step="0.01"
              min="0"
              value="0"
              @focus="($event.target as HTMLInputElement)?.select()"
            />
            <label class="absolute -top-2.5 left-1 bg-gray-800 px-1 text-xs text-gray-400"
              >Weight</label
            >
            <span class="absolute right-0.5 top-1/2 -translate-y-1/2 text-sm text-gray-500"
              >kg</span
            >
          </div>
        </div>

        <!-- Multiplication dot -->
        <div
          class="transition-all duration-300 ease-in-out"
          :class="
            editSet ? 'w-1 opacity-100' : trackVisibility ? 'w-1 opacity-100' : 'w-0 opacity-0'
          "
        >
          <div class="w-1 h-1 bg-gray-500 rounded-full"></div>
        </div>

        <!-- Reps input -->
        <div
          class="transition-all duration-300 ease-in-out"
          :class="
            editSet ? 'w-16 opacity-100' : trackVisibility ? 'w-16 opacity-100' : 'w-0 opacity-0'
          "
        >
          <div class="relative w-16">
            <input
              type="number"
              v-model="localData.progressData.reps"
              inputmode="numeric"
              class="w-full bg-gray-900/50 text-white text-md font-medium px-1 pt-0.5 rounded-md border border-gray-600/50 focus:outline-none text-center transition-all no-spinner"
              :class="editSet ? 'focus:border-purple-400' : 'focus:border-blue-400'"
              placeholder="0"
              min="0"
              value="0"
              @focus="($event.target as HTMLInputElement)?.select()"
            />
            <label class="absolute -top-2.5 left-1 bg-gray-800 px-1 text-xs text-gray-400"
              >Reps</label
            >
          </div>
        </div>

        <!-- Action button - Save or Delete -->
        <div
          class="overflow-hidden transition-all duration-300 ease-in-out"
          :class="
            editSet
              ? 'w-auto opacity-100'
              : trackVisibility
                ? 'w-auto opacity-100'
                : 'w-0 opacity-0'
          "
        >
          <button
            @click="handleAction"
            class="px-3 py-1.5 rounded-md transition-all duration-200 hover:shadow-md whitespace-nowrap"
            :class="
              editSet
                ? 'bg-red-600/80 hover:bg-red-600 text-red-100'
                : isTrackUpdated
                  ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white'
                  : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white'
            "
          >
            <TrashIcon v-if="editSet" className="w-3 h-3" />
            <CheckIcon v-else-if="isTrackUpdated" className="w-3 h-3" />
            <PlusIcon v-else className="w-3 h-3" />
          </button>
        </div>
      </div>

      <!-- Notes section with smooth expand/collapse -->
      <div
        class="flex items-center gap-3 overflow-hidden transition-all duration-300 ease-in-out"
        :class="
          editSet
            ? 'max-h-20 opacity-100'
            : trackVisibility
              ? 'max-h-20 opacity-100'
              : 'w-0 h-0 opacity-0'
        "
      >
        <div v-if="editSet" class="drag-handle text-gray-400 hover:text-gray-300 cursor-grab">
          <DragHandle />
        </div>
        <div class="relative flex-1">
          <input
            type="text"
            v-model="localData.progressData.note"
            class="flex-1 flex w-full bg-gray-900/30 text-white text-sm pl-2 pr-6 py-1 rounded-md border border-gray-600/30 focus:outline-none transition-all placeholder-gray-500 no-spinner"
            :class="editSet ? 'focus:border-purple-400' : 'focus:border-gray-500'"
            placeholder="Add note..."
          />
          <div class="absolute right-2 top-1/2 -translate-y-1/2">
            <svg
              class="w-3 h-3 text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
              ></path>
            </svg>
          </div>
        </div>
      </div>

      <!-- Progress indicator bar with smooth expand/collapse -->
      <div
        class="overflow-hidden transition-all duration-300 ease-in-out"
        :class="
          editSet
            ? 'max-h-4 opacity-100 mt-1.5'
            : trackVisibility
              ? 'max-h-4 opacity-100 mt-1.5'
              : 'max-h-0 opacity-0 mt-0'
        "
      >
        <div class="h-0.5 bg-gray-700 rounded-full overflow-hidden">
          <div
            class="h-full transition-all duration-500"
            :class="
              editSet
                ? 'bg-gradient-to-r from-purple-400 to-purple-500'
                : 'bg-gradient-to-r from-blue-400 to-blue-500'
            "
          ></div>
        </div>
      </div>
    </div>
  </div>

  <ProgressDataHistory :trackId="props.track.id" @data-updated="handleDataUpdated" />
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { ref, reactive, computed, watch } from 'vue'
import { type ProgressTrack, ProgressData } from '@/models/ProgressTrackModel.ts'
import { useModalStore } from '@/stores/modalStore.ts'
import { useProgressTrack } from '@/composables/domain/useProgressTrack'
import { CheckIcon, TrashIcon, HistoryIcon } from '../../icons'

// ======================
// COMPONENT OPTIONS
// ======================
defineOptions({ inheritAttrs: false })

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  track: ProgressTrack
  editSet?: boolean
  trackVisibility?: boolean
}

// ======================
// PROPS
// ======================
const props = defineProps<Props>()

// ======================
// EMITS
// ======================
const emits = defineEmits<{
  'data-updated': [data: ProgressData]
  'pop-progress-track': [id: number]
  'toggle-track': []
  'track-changed': [localData: typeof localData]
}>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const modalStore = useModalStore()
const { addProgressData } = useProgressTrack()

// ======================
// REACTIVE STATE
// ======================
const localData = reactive({
  setName: props.track.name || '',
  progressData: {
    weight: props.track.progressData?.[0]?.weight || 0,
    reps: props.track.progressData?.[0]?.reps || 0,
    note: props.track.progressData?.[0]?.note || '',
    createdAt: props.track.progressData?.[0]?.createdAt || new Date(),
    updatedAt: props.track.progressData?.[0]?.updatedAt || new Date(),
  },
})

// ======================
// COMPUTED
// ======================
const isTrackUpdated = computed(() => {
  if (!localData.progressData.createdAt) return false

  const today = new Date().toDateString()
  const progressDate = new Date(localData.progressData.createdAt).toDateString()

  return progressDate === today
})

// ======================
// METHODS
// ======================
const updateLocalValues = () => {
  localData.setName = props.track.name || ''
  localData.progressData.weight = props.track.progressData?.[0]?.weight || 0
  localData.progressData.reps = props.track.progressData?.[0]?.reps || 0
  localData.progressData.note = props.track.progressData?.[0]?.note || ''
  localData.progressData.createdAt = props.track.progressData?.[0]?.createdAt || new Date()
  localData.progressData.updatedAt = props.track.progressData?.[0]?.updatedAt || new Date()
}

updateLocalValues()

function handleAction() {
  if (props.editSet) {
    emits('pop-progress-track', props.track.id)
  } else {
    handleUpdate()
  }
}

const handleUpdate = async (): Promise<void> => {
  const progressData: ProgressData = {
    id: -1,
    progressTrackId: props.track.id,
    weight: localData.progressData.weight,
    reps: localData.progressData.reps,
    note: localData.progressData.note,
    createdAt: new Date(),
    updatedAt: new Date(),
    formatDate: (date: Date) => date.toLocaleDateString(),
  }

  await addProgressData(
    progressData,
    (data) => {
      localData.progressData.weight = data.weight
      localData.progressData.reps = data.reps
      localData.progressData.note = data.note ?? ''
      localData.progressData.createdAt = data.createdAt
      localData.progressData.updatedAt = data.updatedAt
      emits('data-updated', data)
    },
    {
      successMessage: 'Progress updated successfully!',
      errorMessage: 'Failed to update progress track',
    },
  )
}

function handleDataUpdated(updatedData: ProgressData) {
  localData.progressData.weight = updatedData.weight
  localData.progressData.reps = updatedData.reps
  localData.progressData.note = updatedData.note ?? ''
  localData.progressData.createdAt = updatedData.createdAt
  localData.progressData.updatedAt = updatedData.updatedAt
  emits('data-updated', updatedData)
}

// ======================
// WATCHERS
// ======================
watch(
  () => props.track.progressData?.[0],
  () => {
    updateLocalValues()
  },
  { deep: true },
)

watch(
  () => localData,
  () => {
    if (props.editSet) {
      emits('track-changed', localData)
    }
  },
  { deep: true },
)
</script>
<style scoped>
/* Hide number input spinners/arrows for Chrome, Safari, Edge, Opera */
input.no-spinner::-webkit-outer-spin-button,
input.no-spinner::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
/* Hide number input spinners/arrows for Firefox and standard */
input.no-spinner[type='number'] {
  appearance: textfield;
  -moz-appearance: textfield;
}
</style>
