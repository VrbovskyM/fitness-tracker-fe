<template>
  <div
    class="flex items-center gap-2 gradient-surface-br rounded-md shadow-sm hover:shadow-md transition-all duration-300 hover:border-subtle"
    :class="editSet || trackVisibility ? 'p-2 mb-1.5' : 'px-2 py-1 mb-1'"
  >
    <!-- Main content in single row -->
    <div class="flex-1 grid grid-cols-[minmax(0,1fr)_auto] items-center min-w-0">
      <div
        class="flex items-center transition-all duration-300 ease-in-out min-w-0"
        :class="editSet || trackVisibility ? 'col-span-2 gap-2 mb-1.5' : 'gap-0 mb-0'"
      >
        <!-- Set name - editable or display -->
        <div class="flex items-center gap-1.5 flex-1 min-w-0 overflow-hidden">
          <div
            class="w-1.5 h-1.5 rounded-full"
            :class="editSet ? 'bg-accent-secondary-stats' : 'bg-accent-stats'"
          ></div>

          <!-- Editable set name -->
          <div
            v-if="editForm"
            class="group/name relative flex-1 min-w-0 h-7.5 transition-[height] duration-200 motion-reduce:transition-none"
            :style="{ height: nameHeight }"
          >
            <span
              aria-hidden="true"
              class="pointer-events-none absolute inset-0 z-10 truncate text-primary text-sm font-medium px-2 py-1 border border-transparent group-focus-within/name:invisible"
            >
              {{ editForm.setName }}
            </span>
            <AppTextarea
              v-model="editForm.setName"
              :rows="1"
              resize="none"
              size="sm"
              background="main-50"
              class="absolute inset-0 w-full h-full font-medium overflow-hidden transition-none!"
              :class="{ 'not-focus:text-transparent!': editForm.setName }"
              placeholder="Set name"
              aria-label="Set name"
              @focus="resizeName"
              @input="resizeName"
              @blur="nameHeight = undefined"
              @keydown.enter.prevent
            />
          </div>

          <!-- Display set name with history icon -->
          <div v-else class="flex items-center gap-1.5 flex-1 min-w-0 overflow-hidden">
            <span
              class="flex-1 font-medium text-primary text-sm truncate cursor-pointer"
              @click="emits('toggle-track')"
              >{{ track.name }}</span
            >
            <span
              v-if="!trackVisibility && latest"
              class="shrink-0 text-xs tabular-nums cursor-pointer"
              :class="isTrackUpdated ? 'text-secondary' : 'text-muted'"
              title="Last saved set"
              @click="emits('toggle-track')"
              >{{ latest.weight }} {{ weightUnit }} × {{ latest.reps }}</span
            >
          </div>
        </div>

        <!-- Weight input -->
        <div
          class="overflow-x-clip transition-all duration-300 ease-in-out"
          :class="
            editSet ? 'w-22 opacity-100' : trackVisibility ? 'w-22 opacity-100' : 'w-0 opacity-0'
          "
        >
          <div class="relative w-22">
            <AppInput
              :model-value="inputs.weight"
              @update:model-value="updateInputs({ weight: $event })"
              type="number"
              inputmode="decimal"
              min="0"
              step="0.01"
              size="sm"
              background="main-50"
              class="w-full text-md font-medium pr-5 text-center no-spinner"
              placeholder="0"
              @focus="($event.target as HTMLInputElement)?.select()"
            />
            <label class="absolute -top-2.5 left-1 bg-surface px-1 text-xs text-muted"
              >Weight</label
            >
            <span class="absolute right-0.5 top-1/2 -translate-y-1/2 text-sm text-subtle">{{
              weightUnit
            }}</span>
          </div>
        </div>

        <span
          aria-hidden="true"
          class="grid place-content-center text-secondary text-[15px] leading-none transition-all duration-300 ease-in-out"
          :class="editSet || trackVisibility ? 'w-1 opacity-100' : 'w-0 opacity-0'"
        >
          ×
        </span>

        <!-- Reps input -->
        <div
          class="overflow-x-clip transition-all duration-300 ease-in-out"
          :class="
            editSet ? 'w-16 opacity-100' : trackVisibility ? 'w-16 opacity-100' : 'w-0 opacity-0'
          "
        >
          <div class="relative w-16">
            <AppInput
              :model-value="inputs.reps"
              @update:model-value="updateInputs({ reps: $event })"
              type="number"
              inputmode="numeric"
              min="0"
              step="1"
              size="sm"
              background="main-50"
              class="w-full text-md font-medium text-center no-spinner"
              placeholder="0"
              @focus="($event.target as HTMLInputElement)?.select()"
            />
            <label class="absolute -top-2.5 left-1 bg-surface px-1 text-xs text-muted">Reps</label>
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
          <AppButton
            :variant="editSet ? 'ghost' : 'primary'"
            :intent="editSet ? 'danger' : isTrackUpdated ? 'success' : 'default'"
            class="!py-1.5 flex items-center justify-center"
            :class="editSet ? '!px-2' : '!px-3'"
            :disabled="saving || incomplete"
            :aria-label="editSet ? 'Remove set' : 'Save set'"
            :aria-description="draft ? 'Unsaved changes' : undefined"
            @click="handleAction"
          >
            <TrashIcon v-if="editSet" class-name="w-5 h-5" />
            <DraftCheckIcon v-else-if="draft" class-name="w-4 h-4 -m-0.5" />
            <CheckIcon v-else-if="isTrackUpdated" class-name="w-3 h-3" />
            <PlusIcon v-else class-name="w-3 h-3" />
          </AppButton>
        </div>
      </div>

      <div
        v-show="editSet || trackVisibility"
        class="flex items-center gap-3 min-w-0"
        :class="{ 'col-span-2': editSet }"
      >
        <div v-if="editSet" class="drag-handle text-muted hover:text-secondary cursor-grab">
          <DragHandle />
        </div>
        <div
          class="group/note relative flex-1 min-w-0 h-7.5 transition-[height] duration-200 ease-in-out motion-reduce:transition-none"
          :style="{ height: noteHeight }"
        >
          <div
            aria-hidden="true"
            class="pointer-events-none absolute inset-0 z-10 truncate text-primary text-sm pl-2 pr-6 py-1 border border-transparent group-focus-within/note:invisible"
          >
            {{ inputs.note }}
          </div>
          <AppTextarea
            :model-value="inputs.note"
            @update:model-value="updateInputs({ note: $event })"
            @focus="resizeNote"
            @input="resizeNote"
            @blur="noteHeight = undefined"
            :rows="1"
            resize="none"
            size="sm"
            background="main-50"
            class="absolute inset-0 w-full h-full pr-6! overflow-hidden transition-none!"
            :class="{ 'not-focus:text-transparent!': inputs.note }"
            placeholder="Add note..."
            aria-label="Set note"
          />
          <div class="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2">
            <svg class="w-3 h-3 text-subtle" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

      <AppButton
        v-if="!editSet"
        variant="ghost"
        intent="neutral"
        class="!p-1 ml-1.5"
        title="View history"
        @click="modalStore.toggle(`progress-data-history-${props.track.id}`)"
      >
        <HistoryIcon class="text-muted hover:text-accent-stats transition-colors" />
      </AppButton>

      <!-- Progress indicator bar with smooth expand/collapse -->
      <div
        class="col-span-2 overflow-hidden transition-all duration-300 ease-in-out"
        :class="
          editSet
            ? 'max-h-4 opacity-100 mt-1.5'
            : trackVisibility
              ? 'max-h-4 opacity-100 mt-1.5'
              : 'max-h-0 opacity-0 mt-0'
        "
      >
        <div class="h-0.5 bg-elevated rounded-full overflow-hidden">
          <div
            class="h-full transition-all duration-500"
            :class="editSet ? 'bg-accent-secondary-stats' : 'bg-accent-stats'"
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
import type { ProgressTrack } from '@/models/ProgressTrackModel'
import { ProgressData } from '@/models/ProgressTrackModel'
import type { IWorkoutInputs } from '@/stores/workoutDraftStore'
import { useWorkoutDraftStore } from '@/stores/workoutDraftStore'
import { useModalStore } from '@/stores/modalStore.ts'
import { useProgressTrack } from '@/composables/domain/useProgressTrack'
import { useExpandingNote } from '@/composables/useExpandingNote'
import { useSettingsStore } from '@/stores/settingsStore'
import { Units } from '@/types'
import { CheckIcon, DraftCheckIcon, TrashIcon, HistoryIcon } from '@/components/icons'
import DragHandle from '@/components/ui/base/DragHandle.vue'
import AppInput from '@/components/ui/base/AppInput.vue'
import AppTextarea from '@/components/ui/base/AppTextarea.vue'
import AppButton from '@/components/ui/base/AppButton.vue'

// ======================
// COMPONENT OPTIONS
// ======================
defineOptions({ inheritAttrs: false })

// ======================
// TYPES & INTERFACES
// ======================
interface IProps {
  track: ProgressTrack
  editSet?: boolean
  trackVisibility?: boolean
}

// ======================
// PROPS
// ======================
const props = defineProps<IProps>()

// ======================
// EMITS
// ======================
const emits = defineEmits<{
  'data-updated': [data: ProgressData]
  'pop-progress-track': [id: number]
  'toggle-track': []
  'track-changed': [form: { setName: string; progressData: IWorkoutInputs }]
}>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const drafts = useWorkoutDraftStore()
const modalStore = useModalStore()
const { addProgressData } = useProgressTrack()
const { noteHeight, resizeNote } = useExpandingNote()
const { noteHeight: nameHeight, resizeNote: resizeName } = useExpandingNote()
const settingsStore = useSettingsStore()

// ======================
// REACTIVE STATE
// ======================
const saving = ref(false)
const editForm = props.editSet
  ? reactive({ setName: props.track.name, progressData: savedInputs() })
  : null

// ======================
// COMPUTED
// ======================
const draft = computed(() => (editForm ? undefined : drafts.getDraft(props.track.id)))
const inputs = computed(() => editForm?.progressData ?? { ...savedInputs(), ...draft.value })
const incomplete = computed(
  () => !editForm && (inputs.value.weight === '' || inputs.value.reps === ''),
)
const latest = computed(() => props.track.progressData?.[0])
const isTrackUpdated = computed(() => {
  const createdAt = latest.value?.createdAt
  return (
    !draft.value && !!createdAt && new Date(createdAt).toDateString() === new Date().toDateString()
  )
})
const weightUnit = computed(() => (settingsStore.units === Units.METRIC ? 'kg' : 'lbs'))

// ======================
// METHODS
// ======================
function savedInputs(): IWorkoutInputs {
  const saved = props.track.progressData?.[0]
  return { weight: saved?.weight ?? 0, reps: saved?.reps ?? 0, note: saved?.note ?? '' }
}

function updateInputs(change: Partial<IWorkoutInputs>): void {
  if (editForm) {
    Object.assign(editForm.progressData, change)
    return
  }
  drafts.setDraft(props.track.id, { ...inputs.value, ...change }, savedInputs())
}

async function handleAction(): Promise<void> {
  if (editForm) {
    emits('pop-progress-track', props.track.id)
    return
  }
  if (saving.value || incomplete.value) return

  const submitted = draft.value
  const { weight, reps, note } = inputs.value
  const progressData = Object.assign(new ProgressData(), {
    id: -1,
    progressTrackId: props.track.id,
    weight: Number(weight),
    reps: Number(reps),
    note,
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  saving.value = true
  try {
    await addProgressData(progressData, (data) => {
      if (drafts.getDraft(data.progressTrackId) === submitted) {
        drafts.clearDraft(data.progressTrackId)
      }
      emits('data-updated', data)
    })
  } finally {
    saving.value = false
  }
}

function handleDataUpdated(data: ProgressData): void {
  if (editForm) {
    editForm.progressData = { weight: data.weight, reps: data.reps, note: data.note ?? '' }
  }
  emits('data-updated', data)
}

// ======================
// WATCHERS
// ======================
if (editForm) {
  watch(editForm, () => emits('track-changed', editForm))
}
</script>
