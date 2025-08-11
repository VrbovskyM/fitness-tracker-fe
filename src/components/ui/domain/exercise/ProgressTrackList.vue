<template>
  <div :class="containerClasses">
    <!-- Header -->
    <div v-if="title || $slots.header" class="flex items-center justify-between mb-3">
      <h4 v-if="title" class="text-sm font-medium text-gray-300">{{ title }}</h4>
      <slot name="header" />
    </div>

    <!-- Progress Tracks List -->
    <div v-if="tracks?.length" :class="listClasses">
      <div
        v-for="(track, index) in tracks"
        :key="track.id || `track-${index}`"
        :class="trackItemClasses"
      >
        <!-- Track Name and Data -->
        <div class="flex items-center justify-between">
          <span class="text-white text-sm font-medium">{{ track.name || `Set ${index + 1}` }}</span>

          <div class="flex items-center gap-2 text-sm">
            <!-- Weight -->
            <span v-if="track.weight !== undefined" class="text-white">
              {{ formatNumber(track.weight) }}
              <span class="text-gray-400 ml-1">kg</span>
            </span>

            <!-- Separator -->
            <span
              v-if="track.weight !== undefined && track.reps !== undefined"
              class="text-gray-400"
              >×</span
            >

            <!-- Reps -->
            <span v-if="track.reps !== undefined" class="text-white">
              {{ track.reps }}
              <span class="text-gray-400 ml-1">reps</span>
            </span>

            <!-- Other metrics -->
            <span v-if="track.duration !== undefined" class="text-white">
              {{ formatDuration(track.duration) }}
            </span>

            <span v-if="track.distance !== undefined" class="text-white">
              {{ formatNumber(track.distance) }}
              <span class="text-gray-400 ml-1">{{ track.distanceUnit || 'km' }}</span>
            </span>
          </div>
        </div>

        <!-- Track Note -->
        <p v-if="track.note" class="text-gray-400 text-xs mt-1 leading-relaxed">
          {{ track.note }}
        </p>

        <!-- Track Date -->
        <p v-if="showDate && track.createdAt" class="text-gray-500 text-xs mt-1">
          {{ formatDate(track.createdAt) }}
        </p>

        <!-- Action slot -->
        <div v-if="$slots.action" class="mt-2">
          <slot name="action" :track="track" :index="index" />
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else :class="emptyStateClasses">
      <slot name="empty">
        <p class="text-gray-500 text-sm text-center">No progress tracks recorded</p>
      </slot>
    </div>

    <!-- Footer -->
    <div v-if="$slots.footer" class="mt-4">
      <slot name="footer" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface ProgressTrack {
  id?: number
  name?: string
  weight?: number
  reps?: number
  duration?: number
  distance?: number
  distanceUnit?: string
  note?: string
  createdAt?: string | Date
}

interface Props {
  tracks?: ProgressTrack[]
  title?: string
  showDate?: boolean
  compact?: boolean
  maxItems?: number
}

const props = withDefaults(defineProps<Props>(), {
  showDate: false,
  compact: false,
})

const containerClasses = computed(() => {
  const baseClasses = 'bg-gray-900/50 rounded-lg'
  const paddingClasses = props.compact ? 'p-3' : 'p-4'

  return [baseClasses, paddingClasses].join(' ')
})

const listClasses = computed(() => {
  return 'space-y-3'
})

const trackItemClasses = computed(() => {
  const baseClasses = 'bg-gray-800/40 rounded p-2 border border-gray-700/50'
  return baseClasses
})

const emptyStateClasses = computed(() => {
  const paddingClasses = props.compact ? 'py-4' : 'py-8'
  return paddingClasses
})

const formatNumber = (value: number): string => {
  return value % 1 === 0 ? value.toString() : value.toFixed(1)
}

const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainingSeconds = seconds % 60

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
  } else if (minutes > 0) {
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  } else {
    return `${remainingSeconds}s`
  }
}

const formatDate = (date: string | Date): string => {
  const d = new Date(date)
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>
