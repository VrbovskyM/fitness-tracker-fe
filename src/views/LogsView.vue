<template>
  <div class="w-full p-6">
    <div class="mb-6">
      <h2 class="text-2xl font-bold text-white mb-4">Application Logs</h2>

      <!-- Filters -->
      <div class="bg-gray-800 rounded-lg p-4 mb-6">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <!-- Level Filter -->
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">Level</label>
            <select
              v-model="filters.level"
              class="w-full bg-gray-700 border border-gray-600 text-white rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Levels</option>
              <option value="debug">Debug</option>
              <option value="info">Info</option>
              <option value="warn">Warning</option>
              <option value="error">Error</option>
            </select>
          </div>

          <!-- User ID Filter -->
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">User ID</label>
            <input
              v-model="filters.userId"
              type="text"
              placeholder="Filter by User ID"
              class="w-full bg-gray-700 border border-gray-600 text-white rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <!-- Session ID Filter -->
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">Session ID</label>
            <input
              v-model="filters.sessionId"
              type="text"
              placeholder="Filter by Session ID"
              class="w-full bg-gray-700 border border-gray-600 text-white rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <!-- Client ID Filter -->
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">Client ID</label>
            <input
              v-model="filters.clientId"
              type="text"
              placeholder="Filter by Client ID"
              class="w-full bg-gray-700 border border-gray-600 text-white rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <!-- Message Filter -->
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">Message</label>
            <input
              v-model="filters.message"
              type="text"
              placeholder="Search messages..."
              class="w-full bg-gray-700 border border-gray-600 text-white rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <!-- Source Filter -->
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">Source</label>
            <input
              v-model="filters.source"
              type="text"
              placeholder="Filter by Source"
              class="w-full bg-gray-700 border border-gray-600 text-white rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <!-- Client Version Filter -->
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">Client Version</label>
            <input
              v-model="filters.clientVersion"
              type="text"
              placeholder="Filter by Version"
              class="w-full bg-gray-700 border border-gray-600 text-white rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <!-- Date Range Filter -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">From Date</label>
            <input
              v-model="filters.fromDate"
              type="datetime-local"
              class="w-full bg-gray-700 border border-gray-600 text-white rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">To Date</label>
            <input
              v-model="filters.toDate"
              type="datetime-local"
              class="w-full bg-gray-700 border border-gray-600 text-white rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <!-- Filter Actions -->
        <div class="flex flex-wrap gap-2">
          <button
            @click="clearFilters"
            class="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-md transition-colors"
          >
            Clear Filters
          </button>
          <div class="text-sm text-gray-400 flex items-center">
            Showing {{ filteredLogs.length }} of {{ logs.length }} logs
          </div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="text-center text-gray-400 py-8">Loading logs...</div>

    <!-- No Logs State -->
    <div v-else-if="logs.length === 0" class="text-center text-gray-400 py-8">No logs found.</div>

    <!-- No Filtered Results -->
    <div v-else-if="filteredLogs.length === 0" class="text-center text-gray-400 py-8">
      No logs match the current filters.
    </div>

    <!-- Logs Table -->
    <div v-else class="bg-gray-800 rounded-lg overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-gray-900">
            <tr>
              <th
                class="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-700 transition-colors"
                @click="sortBy('timestamp')"
              >
                <div class="flex items-center space-x-1">
                  <span>Timestamp</span>
                  <span v-if="sortField === 'timestamp'" class="text-blue-400">
                    {{ sortOrder === 'desc' ? '↓' : '↑' }}
                  </span>
                </div>
              </th>
              <th
                class="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-700 transition-colors"
                @click="sortBy('level')"
              >
                <div class="flex items-center space-x-1">
                  <span>Level</span>
                  <span v-if="sortField === 'level'" class="text-blue-400">
                    {{ sortOrder === 'desc' ? '↓' : '↑' }}
                  </span>
                </div>
              </th>
              <th
                class="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"
              >
                Message
              </th>
              <th
                class="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"
              >
                Source
              </th>
              <th
                class="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"
              >
                User ID
              </th>
              <th
                class="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"
              >
                Session ID
              </th>
              <th
                class="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"
              >
                Client ID
              </th>
              <th
                class="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"
              >
                Version
              </th>
              <th
                class="px-4 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-700">
            <tr
              v-for="(log, index) in paginatedLogs"
              :key="log.id || index"
              class="hover:bg-gray-700 transition-colors"
            >
              <td class="px-4 py-4 whitespace-nowrap text-gray-300">
                {{ formatTimestamp(log.timestamp) }}
              </td>
              <td class="px-4 py-4 whitespace-nowrap">
                <span
                  class="inline-flex px-2 py-1 text-xs font-medium rounded-full"
                  :class="getLevelBadgeClass(log.level)"
                >
                  {{ log.level.toUpperCase() }}
                </span>
              </td>
              <td class="px-4 py-4">
                <div class="max-w-xs truncate text-gray-300" :title="log.message">
                  {{ log.message }}
                </div>
              </td>
              <td class="px-4 py-4 whitespace-nowrap text-gray-400">
                {{ log.source || '-' }}
              </td>
              <td class="px-4 py-4 whitespace-nowrap text-gray-400">
                {{ log.userId || '-' }}
              </td>
              <td class="px-4 py-4 whitespace-nowrap text-gray-400">
                <span v-if="log.sessionId" class="font-mono text-xs">
                  {{ log.sessionId.substring(0, 8) }}...
                </span>
                <span v-else>-</span>
              </td>
              <td class="px-4 py-4 whitespace-nowrap text-gray-400">
                <span v-if="log.clientId" class="font-mono text-xs">
                  {{ log.clientId.substring(0, 8) }}...
                </span>
                <span v-else>-</span>
              </td>
              <td class="px-4 py-4 whitespace-nowrap text-gray-400 text-xs">
                {{ log.clientVersion || '-' }}
              </td>
              <td class="px-4 py-4 whitespace-nowrap">
                <button
                  @click="showDetails(log, index)"
                  class="text-blue-400 hover:text-blue-300 text-xs font-medium"
                >
                  View Details
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="bg-gray-900 px-4 py-3 flex items-center justify-between border-t border-gray-700">
        <div class="flex items-center text-sm text-gray-400">
          <span>Show</span>
          <select
            v-model="pageSize"
            class="mx-2 bg-gray-700 border border-gray-600 text-white rounded px-2 py-1"
          >
            <option :value="10">10</option>
            <option :value="25">25</option>
            <option :value="50">50</option>
            <option :value="100">100</option>
          </select>
          <span>per page</span>
        </div>

        <div class="flex items-center space-x-2">
          <span class="text-sm text-gray-400">
            {{ (currentPage - 1) * pageSize + 1 }} -
            {{ Math.min(currentPage * pageSize, filteredLogs.length) }} of {{ filteredLogs.length }}
          </span>
          <button
            @click="currentPage = Math.max(1, currentPage - 1)"
            :disabled="currentPage === 1"
            class="px-3 py-1 text-sm bg-gray-700 text-white rounded hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <button
            @click="currentPage = Math.min(totalPages, currentPage + 1)"
            :disabled="currentPage === totalPages"
            class="px-3 py-1 text-sm bg-gray-700 text-white rounded hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      </div>
    </div>

    <!-- Detail Modal -->
    <div
      v-if="selectedLog"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      @click="closeDetails"
    >
      <div class="bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto" @click.stop>
        <div class="p-6">
          <div class="flex justify-between items-center mb-4">
            <h3 class="text-lg font-semibold text-white">Log Details</h3>
            <button @click="closeDetails" class="text-gray-400 hover:text-white">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                ></path>
              </svg>
            </button>
          </div>

          <div class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 class="text-sm font-medium text-gray-300 mb-2">Timestamp</h4>
                <p class="text-gray-400">{{ formatTimestamp(selectedLog.timestamp) }}</p>
              </div>
              <div>
                <h4 class="text-sm font-medium text-gray-300 mb-2">Level</h4>
                <span
                  class="inline-flex px-2 py-1 text-xs font-medium rounded-full"
                  :class="getLevelBadgeClass(selectedLog.level)"
                >
                  {{ selectedLog.level.toUpperCase() }}
                </span>
              </div>
            </div>

            <div>
              <h4 class="text-sm font-medium text-gray-300 mb-2">Message</h4>
              <p class="text-gray-400">{{ selectedLog.message }}</p>
            </div>

            <div v-if="selectedLog.stack" class="space-y-2">
              <h4 class="text-sm font-medium text-gray-300">Stack Trace</h4>
              <pre class="bg-gray-900 p-4 rounded text-xs text-gray-400 overflow-x-auto">{{
                selectedLog.stack
              }}</pre>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div v-if="selectedLog.source">
                <h4 class="text-sm font-medium text-gray-300 mb-2">Source</h4>
                <p class="text-gray-400">{{ selectedLog.source }}</p>
              </div>
              <div v-if="selectedLog.userId">
                <h4 class="text-sm font-medium text-gray-300 mb-2">User ID</h4>
                <p class="text-gray-400">{{ selectedLog.userId }}</p>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div v-if="selectedLog.sessionId">
                <h4 class="text-sm font-medium text-gray-300 mb-2">Session ID</h4>
                <p class="text-gray-400 font-mono text-sm">{{ selectedLog.sessionId }}</p>
              </div>
              <div v-if="selectedLog.clientId">
                <h4 class="text-sm font-medium text-gray-300 mb-2">Client ID</h4>
                <p class="text-gray-400 font-mono text-sm">{{ selectedLog.clientId }}</p>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div v-if="selectedLog.clientVersion">
                <h4 class="text-sm font-medium text-gray-300 mb-2">Client Version</h4>
                <p class="text-gray-400">{{ selectedLog.clientVersion }}</p>
              </div>
              <div v-if="selectedLog.url">
                <h4 class="text-sm font-medium text-gray-300 mb-2">URL</h4>
                <p class="text-gray-400 break-all">{{ selectedLog.url }}</p>
              </div>
            </div>

            <div v-if="selectedLog.userAgent">
              <h4 class="text-sm font-medium text-gray-300 mb-2">User Agent</h4>
              <p class="text-gray-400 text-sm">{{ selectedLog.userAgent }}</p>
            </div>

            <!-- Additional Data -->
            <div v-if="selectedLog.additionalData">
              <h4 class="text-sm font-medium text-gray-300 mb-2">Additional Data</h4>
              <pre class="bg-gray-900 p-4 rounded text-xs text-gray-400 overflow-x-auto">{{
                formatAdditionalData(selectedLog.additionalData)
              }}</pre>
            </div>

            <!-- Legacy Additional Fields (for backward compatibility) -->
            <div v-if="hasLegacyAdditionalFields(selectedLog)">
              <h4 class="text-sm font-medium text-gray-300 mb-2">Legacy Additional Data</h4>
              <pre class="bg-gray-900 p-4 rounded text-xs text-gray-400 overflow-x-auto">{{
                formatLegacyAdditionalFields(selectedLog)
              }}</pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { db } from '@/db/dexie'
import LogModel from '@/models/LogModel.ts'

interface Filters {
  level: string
  userId: string
  sessionId: string
  clientId: string
  message: string
  source: string
  clientVersion: string
  fromDate: string
  toDate: string
}

const logs = ref<LogModel[]>([])
const loading = ref(true)
const selectedLog = ref<LogModel | null>(null)

// Filters
const filters = ref<Filters>({
  level: '',
  userId: '',
  sessionId: '',
  clientId: '',
  message: '',
  source: '',
  clientVersion: '',
  fromDate: '',
  toDate: '',
})

// Sorting
const sortField = ref<string>('timestamp')
const sortOrder = ref<'asc' | 'desc'>('desc')

// Pagination
const currentPage = ref(1)
const pageSize = ref(25)

// Computed properties
const filteredLogs = computed(() => {
  const filtered = logs.value.filter((log) => {
    // Level filter
    if (filters.value.level && log.level !== filters.value.level) return false

    // User ID filter
    if (
      filters.value.userId &&
      (!log.userId || !log.userId.toLowerCase().includes(filters.value.userId.toLowerCase()))
    )
      return false

    // Session ID filter
    if (
      filters.value.sessionId &&
      (!log.sessionId ||
        !log.sessionId.toLowerCase().includes(filters.value.sessionId.toLowerCase()))
    )
      return false

    // Client ID filter
    if (
      filters.value.clientId &&
      (!log.clientId ||
        !log.clientId.toLowerCase().includes(filters.value.clientId.toLowerCase()))
    )
      return false

    // Message filter
    if (
      filters.value.message &&
      !log.message.toLowerCase().includes(filters.value.message.toLowerCase())
    )
      return false

    // Source filter
    if (
      filters.value.source &&
      (!log.source || !log.source.toLowerCase().includes(filters.value.source.toLowerCase()))
    )
      return false

    // Client Version filter
    if (
      filters.value.clientVersion &&
      (!log.clientVersion ||
        !log.clientVersion.toLowerCase().includes(filters.value.clientVersion.toLowerCase()))
    )
      return false

    // Date range filter
    if (filters.value.fromDate && new Date(log.timestamp) < new Date(filters.value.fromDate))
      return false
    if (filters.value.toDate && new Date(log.timestamp) > new Date(filters.value.toDate))
      return false

    return true
  })

  // Sort logs
  filtered.sort((a, b) => {
    let aVal: any = a[sortField.value as keyof LogModel]
    let bVal: any = b[sortField.value as keyof LogModel]

    if (sortField.value === 'timestamp') {
      aVal = new Date(aVal).getTime()
      bVal = new Date(bVal).getTime()
    }

    if (aVal < bVal) return sortOrder.value === 'asc' ? -1 : 1
    if (aVal > bVal) return sortOrder.value === 'asc' ? 1 : -1
    return 0
  })

  return filtered
})

const totalPages = computed(() => Math.ceil(filteredLogs.value.length / pageSize.value))

const paginatedLogs = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return filteredLogs.value.slice(start, end)
})

// Methods
const formatTimestamp = (timestamp: string): string => {
  return new Date(timestamp).toLocaleString()
}

const getLevelBadgeClass = (level: string): string => {
  const classes = {
    debug: 'bg-gray-600 text-gray-200',
    info: 'bg-blue-600 text-blue-100',
    warn: 'bg-yellow-600 text-yellow-100',
    error: 'bg-red-600 text-red-100',
  }
  return classes[level as keyof typeof classes] || classes.info
}

const sortBy = (field: string) => {
  if (sortField.value === field) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortField.value = field
    sortOrder.value = 'desc'
  }
  currentPage.value = 1
}

const showDetails = (log: LogModel, index: number) => {
  selectedLog.value = log
}

const closeDetails = () => {
  selectedLog.value = null
}

const clearFilters = () => {
  filters.value = {
    level: '',
    userId: '',
    sessionId: '',
    clientId: '',
    message: '',
    source: '',
    clientVersion: '',
    fromDate: '',
    toDate: '',
  }
  currentPage.value = 1
}

const formatAdditionalData = (additionalData: Record<string, string> | string): string => {
  if (typeof additionalData === 'string') {
    try {
      // Try to parse if it's a JSON string
      const parsed = JSON.parse(additionalData)
      return JSON.stringify(parsed, null, 2)
    } catch {
      // Return as-is if not JSON
      return additionalData
    }
  }
  return JSON.stringify(additionalData, null, 2)
}

const hasLegacyAdditionalFields = (log: LogModel): boolean => {
  const knownFields = [
    'id',
    'message',
    'level',
    'timestamp',
    'stack',
    'source',
    'userId',
    'url',
    'userAgent',
    'sessionId',
    'clientId',
    'clientVersion',
    'additionalData',
  ]
  return Object.keys(log).some((key) => !knownFields.includes(key))
}

const formatLegacyAdditionalFields = (log: LogModel): string => {
  const knownFields = [
    'id',
    'message',
    'level',
    'timestamp',
    'stack',
    'source',
    'userId',
    'url',
    'userAgent',
    'sessionId',
    'clientId',
    'clientVersion',
    'additionalData',
  ]
  const additionalFields: Record<string, any> = {}

  Object.keys(log).forEach((key) => {
    if (!knownFields.includes(key)) {
      additionalFields[key] = (log as any)[key]
    }
  })

  return JSON.stringify(additionalFields, null, 2)
}

// Lifecycle
onMounted(async () => {
  try {
    const dbLogs = await db.logs.toArray()
    console.log('Raw DB logs:', dbLogs) // Debug logging
    
    logs.value = dbLogs.map((entry: any, index: number) => {
      try {
        // The logs are stored directly as objects, not nested under 'data'
        // Map to new LogModel format, using the entry directly
        const logModel: LogModel = {
          id: entry.id || index,
          message: entry.message || 'No message',
          level: entry.level || 'info',
          timestamp: entry.timestamp || new Date().toISOString(),
          stack: entry.stack || undefined,
          source: entry.source || undefined,
          userId: entry.userId || undefined,
          url: entry.url || undefined,
          userAgent: entry.userAgent || undefined,
          sessionId: entry.sessionId || undefined,
          clientId: entry.clientId || undefined,
          clientVersion: entry.clientVersion || undefined,
          additionalData: entry.additionalData || undefined,
        }

        // Include any additional fields that might be present
        Object.keys(entry).forEach((key) => {
          if (
            ![
              'id',
              'message',
              'level',
              'timestamp',
              'stack',
              'source',
              'userId',
              'url',
              'userAgent',
              'sessionId',
              'clientId',
              'clientVersion',
              'additionalData',
            ].includes(key)
          ) {
            ;(logModel as any)[key] = entry[key]
          }
        })

        return logModel
      } catch (error) {
        console.error(`Failed to parse log entry ${index}:`, error, entry)
        return {
          id: index,
          message: `Parse error: ${error instanceof Error ? error.message : 'Unknown error'}`,
          level: 'error' as const,
          timestamp: new Date().toISOString(),
          stack: error instanceof Error ? error.stack : undefined,
          source: 'Log Parser',
        } as LogModel
      }
    })

    console.log('Processed logs:', logs.value) // Debug logging
  } catch (error) {
    console.error('Failed to load logs:', error)
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
/* Custom scrollbar for webkit browsers */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: #374151;
}

::-webkit-scrollbar-thumb {
  background: #6b7280;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: #9ca3af;
}
</style>