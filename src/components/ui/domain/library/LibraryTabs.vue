<template>
  <div class="mb-4">
    <div class="flex bg-gray-800/60 rounded-lg p-1 border border-gray-700/30">
      <button
        @click="emit('tab-change', 'templates')"
        class="flex-1 px-3 py-1.5 text-sm font-medium rounded-md transition-all cursor-pointer"
        :class="
          props.activeTab === 'templates'
        ? 'bg-blue-500 text-white'
        : 'text-gray-300 hover:text-white'
        "
      >
        Templates
      </button>
      <button
        @click="emit('tab-change', 'workouts')"
        class="flex-1 px-3 py-1.5 text-sm font-medium rounded-md transition-all cursor-pointer"
        :class="
          props.activeTab === 'workouts'
        ? 'bg-blue-500 text-white'
        : 'text-gray-300 hover:text-white'
        "
      >
        Workouts
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from 'vue'

const props = defineProps<{ activeTab: string }>()

const emit = defineEmits<{
  'tab-change': [string]
}>()
</script>
