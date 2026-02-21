<template>
  <Modal :modalId="`progress-data-history-${props.trackId}`" modalClass="w-full mx-4">
    <div class="bg-gray-800 rounded-lg shadow-lg max-w-6xl mx-auto">
      <!-- Tab Navigation -->
      <div class="flex mb-6 border-b border-gray-700">
        <button
          @click="activeTab = 'table'"
          :class="[
            'px-4 py-2 font-medium text-sm transition-colors border-b-2',
            activeTab === 'table'
              ? 'text-blue-400 border-blue-400'
              : 'text-gray-400 border-transparent hover:text-gray-200',
          ]"
        >
          Table View
        </button>
        <button
          @click="activeTab = 'graph'"
          :class="[
            'px-4 py-2 font-medium text-sm transition-colors border-b-2 ml-4',
            activeTab === 'graph'
              ? 'text-blue-400 border-blue-400'
              : 'text-gray-400 border-transparent hover:text-gray-200',
          ]"
        >
          Graph View
        </button>
      </div>

      <!-- Table View -->
      <div v-if="activeTab === 'table'" class="overflow-x-auto">
        <table class="min-w-full text-sm">
          <thead>
            <tr class="bg-gray-750 border-b border-gray-600">
              <th class="px-3 py-3 text-left font-medium text-gray-200">Weight</th>
              <th class="px-3 py-3 text-left font-medium text-gray-200">Reps</th>
              <th class="px-3 py-3 text-left font-medium text-gray-200 hidden sm:table-cell">
                Note
              </th>
              <th class="px-3 py-3 text-left font-medium text-gray-200">Date</th>
              <th class="px-3 py-3 text-left font-medium text-gray-200 w-24">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-600">
            <tr
              v-for="(data, index) in history"
              :key="data.id"
              class="hover:bg-gray-700 transition-colors"
              :class="[index === 0 ? 'bg-gray-700/50' : '']"
            >
              <!-- Weight Column -->
              <td class="px-3 py-3">
                <div class="text-white font-medium">
                  {{ data.weight }}kg
                  <span v-if="isLatest(data)" class="ml-1 text-xs text-blue-400">(Latest)</span>
                </div>
              </td>

              <!-- Reps Column -->
              <td class="px-3 py-3">
                <div class="text-white">{{ data.reps }}</div>
              </td>

              <!-- Note Column -->
              <td class="px-3 py-3 hidden sm:table-cell">
                <div class="text-gray-200 max-w-32 truncate" :title="data.note">
                  {{ data.note || '-' }}
                </div>
              </td>

              <!-- Created At Column -->
              <td class="px-3 py-3">
                <div class="text-gray-200 text-sm">
                  {{ formatDate(data.createdAt?.toString()) }}
                </div>
              </td>

              <!-- Actions Column -->
              <td class="px-3 py-3">
                <div class="flex items-center space-x-2">
                  <button
                    @click="modalStore.open(`edit-data-${data.id}`)"
                    class="text-blue-400 hover:text-blue-300 p-1 rounded hover:bg-gray-600 transition-colors"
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
                    class="text-red-400 hover:text-red-300 p-1 rounded hover:bg-gray-600 transition-colors"
                    :disabled="isSaving"
                    title="Delete"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="history.length === 0">
              <td colspan="6" class="px-3 py-8 text-center text-gray-400">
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
            <span class="text-gray-200 text-sm font-medium">Y-Axis:</span>
            <select
              v-model="graphMetric"
              class="bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="weight">Weight (kg)</option>
              <option value="volume">Volume (weight × reps)</option>
            </select>
          </label>
        </div>

        <!-- Chart Container -->
        <div v-if="history.length > 0" class="bg-gray-900 p-4 rounded-lg">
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
                  class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400 mb-2"
                ></div>
                <p class="text-gray-400">Loading chart...</p>
              </div>
            </div>
          </div>
        </div>

        <div v-if="history.length === 0" class="text-center py-12">
          <p class="text-gray-400">No progress data to display</p>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="isLoading" class="text-center py-8">
        <div
          class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"
        ></div>
        <p class="text-gray-400 mt-2">Loading progress data...</p>
      </div>
    </div>

    <!-- Edit Modals for each data item -->
    <Modal
      v-for="data in history"
      :key="`edit-modal-${data.id}`"
      :modalId="`edit-data-${data.id}`"
      modalClass="w-full max-w-md mx-4"
    >
      <h3 class="text-lg font-semibold text-white">Edit Progress Data</h3>

      <form @submit.prevent="saveEdit(data)" class="space-y-4">
        <!-- Weight Input -->
        <div>
          <label class="block text-sm font-medium text-gray-200 mb-2">Weight (kg)</label>
          <input
            v-model.number="getEditForm(data.id).weight"
            type="number"
            step="0.01"
            min="0"
            class="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter weight"
          />
        </div>

        <!-- Reps Input -->
        <div>
          <label class="block text-sm font-medium text-gray-200 mb-2">Reps</label>
          <input
            v-model.number="getEditForm(data.id).reps"
            type="number"
            min="0"
            class="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter reps"
          />
        </div>

        <!-- Note Input -->
        <div>
          <label class="block text-sm font-medium text-gray-200 mb-2">Note (optional)</label>
          <input
            v-model="getEditForm(data.id).note"
            type="text"
            class="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Add a note"
          />
        </div>

        <!-- Created At Input -->
        <div>
          <label class="block text-sm font-medium text-gray-200 mb-2">Date</label>
          <input
            v-model="getEditForm(data.id).createdAt"
            type="datetime-local"
            class="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <!-- Action Buttons -->
        <div class="flex space-x-3 pt-4">
          <button
            type="button"
            @click="modalStore.close(`edit-data-${data.id}`)"
            :disabled="isSaving"
            class="flex-1 bg-gray-600 hover:bg-gray-700 disabled:bg-gray-800 text-white py-2 px-4 rounded-lg font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            :disabled="isSaving"
            class="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center"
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
          </button>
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
import Modal from '@/components/ui/interaction/Modal.vue'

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
const modalStore = useModalStore()
const {
  updateProgressData: updateProgressDataComposable,
  deleteProgressData: deleteProgressDataComposable,
  getProgressTrackWithData,
  isLoading,
} = useProgressTrack()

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
      weight: number
      reps: number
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
const formatDateTimeLocal = (dateString: string) => {
  try {
    const date = new Date(dateString)
    return date.toISOString().slice(0, 16)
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
        createdAt: formatDateTimeLocal(data.createdAt?.toString() || ''),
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

// Save edited data
const saveEdit = async (data: ProgressData) => {
  const form = getEditForm(data.id)

  if (
    form.weight == null ||
    String(form.weight) === '' ||
    isNaN(Number(form.weight)) ||
    Number(form.weight) < 0 ||
    form.reps == null ||
    String(form.reps) === '' ||
    isNaN(Number(form.reps)) ||
    Number(form.reps) < 0
  ) {
    alert('Weight and reps are required and must be numbers zero or greater')
    return
  }

  const updateData = {
    id: data.id,
    weight: form.weight,
    reps: form.reps,
    note: form.note ? form.note : undefined,
    createdAt: form.createdAt
      ? new Date(form.createdAt)
      : data.createdAt
        ? new Date(data.createdAt)
        : new Date(),
    updatedAt: new Date(),
    progressTrackId: data.progressTrackId,
    formatDate: data.formatDate,
  }

  await updateProgressDataComposable(
    updateData as ProgressData,
    (updatedData) => {
      // Update local data
      const index = history.value.findIndex((item) => item.id === data.id)
      if (index !== -1) {
        history.value[index] = {
          ...history.value[index],
          ...updatedData,
        }
      }

      // Clear form and close modal
      delete editForms.value[data.id]
      modalStore.close(`edit-data-${data.id}`)

      // Mark data as modified instead of emitting immediately
      dataModified.value = true
    },
    {
      successMessage: 'Progress data updated successfully',
    },
  )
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

// Computed properties for chart data
const chartData = computed(() => {
  if (!history.value || history.value.length === 0) {
    return { labels: [], datasets: [] }
  }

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
      label = 'Weight (kg)'
      break
    case 'volume':
      data = sortedData.map((item) => item.weight * item.reps)
      label = 'Volume (kg)'
      break
  }

  return {
    labels,
    datasets: [
      {
        label,
        data,
        borderColor: '#60A5FA',
        backgroundColor: 'rgba(96, 165, 250, 0.1)',
        pointBackgroundColor: '#60A5FA',
        pointBorderColor: '#1E40AF',
        pointHoverBackgroundColor: '#93C5FD',
        pointHoverBorderColor: '#1E40AF',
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
        color: '#E5E7EB',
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
        color: '#9CA3AF',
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
        color: '#9CA3AF',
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
