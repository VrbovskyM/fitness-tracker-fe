<template>
  <div class="p-6 max-w-2xl mx-auto">
    <h2 class="text-xl font-bold mb-4 text-white">Error Logs</h2>
    <div v-if="logs.length === 0" class="text-gray-400">No logs found.</div>
    <div v-else class="space-y-4">
      <div v-for="(log, idx) in logs" :key="idx" class="bg-gray-800 rounded-lg p-4 text-sm">
        <div class="mb-2">
          <span class="font-semibold text-blue-400">Time:</span>
          <span class="text-gray-300">{{ log.time }}</span>
        </div>
        <div class="mb-2">
          <span class="font-semibold text-blue-400">Message:</span>
          <span class="text-gray-300">{{ log.message }}</span>
        </div>
        <div v-if="log.stack" class="mb-2">
          <span class="font-semibold text-blue-400">Stack:</span>
          <pre class="text-gray-400 whitespace-pre-wrap">{{ log.stack }}</pre>
        </div>
        <div class="mb-2">
          <span class="font-semibold text-blue-400">Action Source:</span>
          <pre class="text-gray-400 whitespace-pre-wrap">{{ log.actionSource }}</pre>
        </div>
        <details>
          <summary class="cursor-pointer text-blue-300">Raw Error Object</summary>
          <pre class="text-gray-400 whitespace-pre-wrap">{{ log.errorObj }}</pre>
        </details>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { db } from '@/db/dexie'

interface LogEntry {
  message: string
  stack?: string
  errorObj: string
  time: string
  actionSource: string
}

const logs = ref<LogEntry[]>([])

onMounted(async () => {
  const dbLogs = await db.logs.toArray()
  logs.value = dbLogs.map((entry: any) => {
    try {
      return JSON.parse(entry.data)
    } catch {
      return { message: 'Corrupted log', errorObj: '', time: '', actionSource: '', stack: '' }
    }
  })
  // Sort by time descending
  logs.value.sort((a, b) => b.time.localeCompare(a.time))
})
</script>

<style scoped>
pre {
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
