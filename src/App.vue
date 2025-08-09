<script setup lang="ts">
import { RouterView } from 'vue-router'
import { onMounted } from 'vue'
import { DexieExerciseRepository } from '@/repositories/dexie/DexieExerciseRepository'

// Initialize exercise templates when app starts
onMounted(async () => {
  try {
    const exerciseRepo = new DexieExerciseRepository()
    await exerciseRepo.bulkAddTempData()
  } catch (error) {
    console.error('Failed to initialize exercise templates:', error)
  }
})
</script>

<template>
  <RouterView />
</template>
