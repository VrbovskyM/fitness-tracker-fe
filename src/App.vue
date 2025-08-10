<script setup lang="ts">
import { RouterView } from 'vue-router'
import { onMounted } from 'vue'
import { DexieExerciseTemplateRepository } from '@/repositories/dexie/DexieExerciseTemplateRepository.ts'

// Initialize exercise templates when app starts
onMounted(async () => {
  try {
    const exerciseRepo = new DexieExerciseTemplateRepository()
    await exerciseRepo.bulkAddTempData()
  } catch (error) {
    console.error('Failed to initialize exercise templates:', error)
  }
})
</script>

<template>
  <RouterView />
</template>
