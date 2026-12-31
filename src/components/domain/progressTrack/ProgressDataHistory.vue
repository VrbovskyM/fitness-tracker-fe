<template>
  <Modal :modalId="`progress-data-history-${props.trackId}`" modalClass="w-full mx-4">
    <div class="bg-surface rounded-lg max-w-6xl mx-auto">
      <!-- Tab Navigation -->
      <div class="flex mb-6 border-b border-default">
        <button
          @click="activeTab = 'table'"
          :class="[
            'px-4 py-2 font-medium text-sm transition-colors border-b-2',
            activeTab === 'table'
              ? 'text-accent border-accent'
              : 'text-muted border-transparent hover:text-secondary',
          ]"
        >
          Table View
        </button>
        <button
          @click="activeTab = 'graph'"
          :class="[
            'px-4 py-2 font-medium text-sm transition-colors border-b-2 ml-4',
            activeTab === 'graph'
              ? 'text-accent border-accent'
              : 'text-muted border-transparent hover:text-secondary',
          ]"
        >
          Graph View
        </button>
      </div>

      <!-- Table View -->
      <div v-if="activeTab === 'table'" class="overflow-x-auto">
        <table class="min-w-full text-sm">
          <thead>
            <tr class="bg-elevated border-b border-default">
              <th class="px-3 py-3 text-left font-medium text-secondary">Weight</th>
              <th class="px-3 py-3 text-left font-medium text-secondary">Reps</th>
              <th class="px-3 py-3 text-left font-medium text-secondary hidden sm:table-cell">
                Note
              </th>
              <th class="px-3 py-3 text-left font-medium text-secondary">Date</th>
              <th class="px-3 py-3 text-left font-medium text-secondary w-24">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            <tr
              v-for="(data, index) in history"
              :key="data.id"
              class="hover:bg-hover transition-colors"
              :class="[index === 0 ? 'bg-hover/50' : '']"
            >
              <!-- Weight Column -->
              <td class="px-3 py-3">
                <div class="text-primary font-medium">
                  {{ data.weight }}{{ weightUnit }}
                  <span v-if="isLatest(data)" class="ml-1 text-xs text-accent">(Latest)</span>
                </div>
              </td>

              <!-- Reps Column -->
              <td class="px-3 py-3">
                <div class="text-primary">{{ data.reps }}</div>
              </td>

              <!-- Note Column -->
              <td class="px-3 py-3 hidden sm:table-cell">
                <div class="text-secondary max-w-32 truncate" :title="data.note">
                  {{ data.note || '-' }}
                </div>
              </td>

              <!-- Created At Column -->
              <td class="px-3 py-3">
                <div class="text-secondary text-sm">
                  {{ formatDate(data.createdAt?.toString()) }}
                </div>
              </td>

              <!-- Actions Column -->
              <td class="px-3 py-3">
                <div class="flex items-center space-x-2">
                  <button
                    @click="openEdit(data.id)"
                    class="text-accent hover:text-accent-hover p-1 rounded hover:bg-hover transition-colors"
                    :disabled="isSaving"
                    title="Edit"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                      />
                    </svg>
                  </button>
                  <button
                    @click="deleteProgressData(data.id)"
                    class="w-8 h-8 flex items-center justify-center rounded-md transition-colors text-danger-text hover:text-danger-hover hover:bg-danger-muted"
                    :disabled="isSaving"
                    title="Delete"
                  >
                    <TrashIcon class-name="w-5 h-5" />
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!isLoading && history.length === 0">
              <td colspan="6" class="px-3 py-8 text-center text-muted">
                No progress data recorded yet
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Graph View -->
      <div v-if="activeTab === 'graph'" class="space-y-4">
        <!-- Graph Controls -->
        <div class="flex flex-wrap gap-4 items-center mb-4">
          <label class="flex items-center space-x-2">
            <span class="text-secondary text-sm font-medium">Y-Axis:</span>
            <select
              v-model="graphMetric"
              class="bg-elevated border border-default rounded px-3 py-2 text-primary text-sm focus:ring-2 focus:ring-accent focus:border-accent"
            >
              <option value="weight">Weight ({{ weightUnit }})</option>
              <option value="volume">Volume (weight × reps)</option>
            </select>
          </label>
        </div>

        <!-- Chart Container -->
        <div v-if="history.length > 0" class="bg-main p-4 rounded-lg">
          <div class="h-96 w-full">
            <component
              v-if="chartReady && LineChart"
              :is="LineChart"
              :data="chartData"
              :options="chartOptions"
            />
            <div v-else class="flex items-center justify-center h-full">
              <div class="text-center">
                <div
                  class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-accent mb-2"
                ></div>
                <p class="text-muted">Loading chart...</p>
              </div>
            </div>
          </div>
        </div>

        <div v-if="!isLoading && history.length === 0" class="text-center py-12">
          <p class="text-muted">No progress data to display</p>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="isLoading" class="text-center py-8">
        <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
        <p class="text-muted mt-2">Loading progress data...</p>
      </div>
    </div>

    <!-- Edit Modals for each data item -->
    <Modal
      v-for="data in history"
      :key="`edit-modal-${data.id}`"
      :modalId="`edit-data-${data.id}`"
      modalClass="w-full max-w-md mx-4"
    >
      <h3 class="text-lg font-semibold text-primary">Edit Progress Data</h3>

      <form novalidate @submit.prevent="saveEdit(data)" class="space-y-4">
        <!-- Weight Input -->
        <div>
          <label class="block text-sm font-medium text-secondary mb-2"
            >Weight ({{ weightUnit }})</label
          >
          <AppInput
            v-model="getEditForm(data.id).weight"
            type="number"
            inputmode="decimal"
            min="0"
            step="0.01"
            class="w-full no-spinner"
            @focus="($event.target as HTMLInputElement)?.select()"
            placeholder="Enter weight"
          />
        </div>

        <!-- Reps Input -->
        <div>
          <label class="block text-sm font-medium text-secondary mb-2">Reps</label>
          <AppInput
            v-model="getEditForm(data.id).reps"
            type="number"
            inputmode="numeric"
            min="0"
            step="1"
            class="w-full no-spinner"
            @focus="($event.target as HTMLInputElement)?.select()"
            placeholder="Enter reps"
          />
        </div>

        <!-- Note Input -->
        <div>
          <label class="block text-sm font-medium text-secondary mb-2">Note (optional)</label>
          <input
            v-model="getEditForm(data.id).note"
            type="text"
            class="w-full bg-elevated border border-default rounded-lg px-3 py-2 text-primary focus:ring-2 focus:ring-accent focus:border-accent"
            placeholder="Add a note"
          />
        </div>

        <!-- Created At Input -->
        <div>
          <label class="block text-sm font-medium text-secondary mb-2">Date</label>
          <input
            v-model="getEditForm(data.id).createdAt"
            type="datetime-local"
            class="w-full cursor-pointer bg-elevated border border-default rounded-lg px-3 py-2 text-primary focus:ring-2 focus:ring-accent focus:border-accent"
            @click="($event.currentTarget as HTMLInputElement).showPicker?.()"
          />
        </div>

        <!-- Action Buttons -->
        <div class="flex space-x-3 pt-4">
          <AppButton
            type="button"
            @click="modalStore.close(`edit-data-${data.id}`)"
            :disabled="isSaving"
            variant="secondary"
            intent="neutral"
            class="flex-1"
          >
            Cancel
          </AppButton>
          <AppButton
            type="submit"
            :disabled="isSaving"
            variant="primary"
            intent="default"
            class="flex-1"
          >
            <svg
              v-if="isSaving"
              class="w-4 h-4 mr-2 animate-spin"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <circle cx="12" cy="12" r="10" stroke-width="4" class="opacity-25" />
              <path
                class="opacity-75"
                fill="currentColor"
                d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            {{ isSaving ? 'Saving...' : 'Save Changes' }}
          </AppButton>
        </div>
      </form>
    </Modal>
  </Modal>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { ref, computed, watch } from 'vue'
import { ProgressData, ProgressTrack } from '@/models/ProgressTrackModel.ts'
import { useModalStore } from '@/stores/modalStore.ts'
import { useProgressTrack } from '@/composables/domain/useProgressTrack'
import { ProgressTrackService } from '@/services/ProgressTrackService'
import { useSettingsStore } from '@/stores/settingsStore'
import { Units } from '@/types'
import Modal from '@/components/ui/interaction/Modal.vue'
import { useFlashStore } from '@/stores/flashStore'
import AppInput from '@/components/ui/base/AppInput.vue'
import AppButton from '@/components/ui/base/AppButton.vue'
import TrashIcon from '@/components/icons/TrashIcon.vue'

// ======================
// TYPES & INTERFACES
// ======================
interface Props {
  trackId: number
}

// ======================
// PROPS
// ======================
const props = defineProps<Props>()

// ======================
// EMITS
// ======================
const emit = defineEmits<{
  (e: 'data-updated', updatedData: ProgressData): void
}>()

// ======================
// COMPOSABLES & SERVICES
// ======================
const flashStore = useFlashStore()
const modalStore = useModalStore()
const {
  updateProgressData: updateProgressDataComposable,
  deleteProgressData: deleteProgressDataComposable,
  getProgressTrackWithData,
  isLoading,
} = useProgressTrack()
const settingsStore = useSettingsStore()

// ======================
// REACTIVE STATE
// ======================
const history = ref<ProgressData[]>([])
const activeTab = ref<'table' | 'graph'>('table')
const graphMetric = ref<'weight' | 'volume'>('weight')
const chartReady = ref(false)
const isSaving = ref(false)
const dataModified = ref(false)
const editForms = ref<
  Record<
    number,
    {
      weight: number | string
      reps: number | string
      note: string
      createdAt: string
    }
  >
>({})

// ======================
// CHART INITIALIZATION
// ======================
let LineChart: any = null
let ChartJS: any = null

const initializeChart = async () => {
  if (!LineChart) {
    const [{ Line }, chartModule] = await Promise.all([import('vue-chartjs'), import('chart.js')])

    LineChart = Line
    ChartJS = chartModule.Chart

    ChartJS.register(
      chartModule.CategoryScale,
      chartModule.LinearScale,
      chartModule.PointElement,
      chartModule.LineElement,
      chartModule.Title,
      chartModule.Tooltip,
      chartModule.Legend,
      chartModule.Filler,
    )
  }
}

// Helper function to format dates
const formatDate = (dateString: string) => {
  try {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
    })
  } catch {
    return dateString
  }
}

// Helper function to format date for datetime-local input
const formatDateTimeLocal = (dateString: Date | string): string => {
  try {
    const date = new Date(dateString)
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
  } catch {
    return ''
  }
}

// Get or create edit form for a specific data item
const getEditForm = (dataId: number) => {
  if (!editForms.value[dataId]) {
    const data = history.value.find((item) => item.id === dataId)
    if (data) {
      editForms.value[dataId] = {
        weight: data.weight,
        reps: data.reps,
        note: data.note || '',
        createdAt: formatDateTimeLocal(data.createdAt),
      }
    }
  }
  return (
    editForms.value[dataId] || {
      weight: 0,
      reps: 0,
      note: '',
      createdAt: '',
    }
  )
}

function openEdit(id: number): void {
  delete editForms.value[id]
  modalStore.open(`edit-data-${id}`)
}

const saveEdit = async (data: ProgressData): Promise<void> => {
  if (isSaving.value) return
  const form = getEditForm(data.id)
  const error = ProgressTrackService.inputError(form.weight, form.reps)
  if (error) {
    flashStore.error(error)
    return
  }

  const updated = {
    ...data,
    weight: Number(form.weight),
    reps: Number(form.reps),
    note: form.note,
    createdAt:
      form.createdAt && form.createdAt !== formatDateTimeLocal(data.createdAt)
        ? new Date(form.createdAt)
        : data.createdAt,
    updatedAt: new Date(),
    formatDate: data.formatDate,
  }

  isSaving.value = true
  try {
    await updateProgressDataComposable(
      updated,
      (updatedData) => {
        const index = history.value.findIndex((item) => item.id === data.id)
        if (index !== -1) history.value[index] = updatedData
        delete editForms.value[data.id]
        modalStore.close(`edit-data-${data.id}`)
        dataModified.value = true
      },
      { successMessage: 'Progress data updated successfully' },
    )
  } finally {
    isSaving.value = false
  }
}

// Delete progress data
const deleteProgressData = async (id: number) => {
  if (history.value.length === 1) {
    alert(
      'You cannot delete the only progress data entry. Please add another entry before deleting this one.',
    )
    return
  }
  if (
    !confirm('Are you sure you want to delete this progress data? This action cannot be undone.')
  ) {
    return
  }
  await deleteProgressDataComposable(
    id,
    () => {
      // Remove from local data
      history.value = history.value.filter((item) => item.id !== id)

      // Mark data as modified instead of emitting immediately
      dataModified.value = true
    },
    {
      successMessage: 'Progress data deleted successfully',
    },
  )
}

// Helper function to check if a data item is the latest entry
const isLatest = (data: ProgressData) => {
  if (!history.value.length) return false
  // Find the latest by createdAt date
  const latest = history.value.reduce((prev, curr) =>
    new Date(curr.createdAt) > new Date(prev.createdAt) ? curr : prev,
  )
  return data.id === latest.id
}

// ======================
// COMPUTED
// ======================
const weightUnit = computed(() => (settingsStore.units === Units.METRIC ? 'kg' : 'lbs'))

const getChartColor = (varName: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(varName).trim()

// Computed properties for chart data
const chartData = computed(() => {
  if (!history.value || history.value.length === 0) {
    return { labels: [], datasets: [] }
  }

  void settingsStore.theme

  const accentColor = getChartColor('--accent-primary')
  const accentHover = getChartColor('--accent-primary-hover')
  const accentMuted = getChartColor('--accent-primary-muted')

  // Sort data by date for proper timeline
  const sortedData = [...history.value].sort((a, b) => {
    const dateA = new Date(a.createdAt)
    const dateB = new Date(b.createdAt)
    return dateA.getTime() - dateB.getTime()
  })

  const labels = sortedData.map((item) => {
    const date = new Date(item.createdAt)
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
    })
  })

  let data: number[] = []
  let label = ''

  switch (graphMetric.value) {
    case 'weight':
      data = sortedData.map((item) => item.weight)
      label = `Weight (${weightUnit.value})`
      break
    case 'volume':
      data = sortedData.map((item) => item.weight * item.reps)
      label = `Volume (${weightUnit.value})`
      break
  }

  return {
    labels,
    datasets: [
      {
        label,
        data,
        borderColor: accentColor,
        backgroundColor: accentMuted,
        pointBackgroundColor: accentColor,
        pointBorderColor: accentHover,
        pointHoverBackgroundColor: accentHover,
        pointHoverBorderColor: accentHover,
        pointRadius: 6,
        pointHoverRadius: 8,
        borderWidth: 2,
        fill: true,
        tension: 0,
      },
    ],
  }
})

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  layout: {
    padding: {
      bottom: 10,
    },
  },
  plugins: {
    legend: {
      labels: {
        color: getChartColor('--text-primary'),
      },
    },
    tooltip: {
      backgroundColor: 'rgba(31, 41, 55, 0.9)',
      titleColor: '#F3F4F6',
      bodyColor: '#E5E7EB',
      borderColor: '#6B7280',
      borderWidth: 1,
      callbacks: {
        title: (tooltipItems: any[]) => {
          // Show full date in tooltip
          if (tooltipItems && tooltipItems.length > 0) {
            const dataIndex = tooltipItems[0].dataIndex
            const sortedData = [...history.value].sort((a, b) => {
              const dateA = new Date(a.createdAt)
              const dateB = new Date(b.createdAt)
              return dateA.getTime() - dateB.getTime()
            })
            const item = sortedData[dataIndex]
            if (item) {
              return formatDate(item.createdAt.toString())
            }
          }
          return tooltipItems[0]?.label || ''
        },
        afterBody: (tooltipItems: any[]) => {
          if (tooltipItems && tooltipItems.length > 0) {
            const dataIndex = tooltipItems[0].dataIndex
            const sortedData = [...history.value].sort((a, b) => {
              const dateA = new Date(a.createdAt)
              const dateB = new Date(b.createdAt)
              return dateA.getTime() - dateB.getTime()
            })
            const note = sortedData[dataIndex]?.note
            return note ? [`Note: ${note}`] : []
          }
          return []
        },
      },
    },
  },
  scales: {
    x: {
      ticks: {
        color: getChartColor('--text-muted'),
        maxRotation: 0,
        minRotation: 0,
        maxTicksLimit: window.innerWidth < 768 ? 4 : 8,
        callback: function (value: any, index: number) {
          return (this as any).chart.data.labels[index]
        },
      },
      grid: {
        color: 'rgba(156, 163, 175, 0.1)',
      },
    },
    y: {
      beginAtZero: true, // This ensures the y-axis starts at 0
      min: 0, // Explicitly set minimum value to 0
      ticks: {
        color: getChartColor('--text-muted'),
      },
      grid: {
        color: 'rgba(156, 163, 175, 0.1)',
      },
    },
  },
  interaction: {
    intersect: false,
    mode: 'index' as const,
  },
}))

watch(
  () => modalStore.isOpen(`progress-data-history-${props.trackId}`),
  async (isOpen, wasOpen) => {
    if (isOpen && !wasOpen) {
      // Modal is opening - fetch data and reset modification flag
      dataModified.value = false
      await getProgressTrackWithData(props.trackId, (track: ProgressTrack | null) => {
        history.value = track?.progressData || []
      })
    } else if (!isOpen && wasOpen && dataModified.value) {
      // Modal is closing and data was modified - emit the latest data
      if (history.value.length > 0) {
        const updatedData = history.value.reduce((prev, curr) =>
          new Date(curr.createdAt) > new Date(prev.createdAt) ? curr : prev,
        )
        emit('data-updated', updatedData)
      }
      dataModified.value = false
    }
  },
)

// Initialize chart when switching to graph tab
watch(activeTab, async (newTab) => {
  if (newTab === 'graph' && !chartReady.value) {
    try {
      await initializeChart()
      chartReady.value = true
    } catch (error) {
      console.error('Failed to load chart:', error)
    }
  }
})
</script>
