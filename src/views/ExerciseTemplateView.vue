<template>
  <div class="bg-gray-900 text-white min-h-screen py-8">
    <div class="max-w-2xl mx-auto bg-gray-800/80 rounded-lg shadow-lg p-6">
      <div class="flex flex-col items-center gap-4">
        <!-- Exercise Image (smaller for low-res GIFs) -->
        <div
          class="w-28 h-28 rounded-lg overflow-hidden border border-gray-600/30 bg-gray-800 flex items-center justify-center"
        >
          <img
            v-if="exerciseTemplate?.gifUrl"
            :src="exerciseTemplate.gifUrl"
            :alt="exerciseTemplate.name"
            class="w-full h-full object-contain"
          />
          <div v-else class="w-full h-full flex items-center justify-center">
            <svg
              class="w-12 h-12 text-gray-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.5"
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
        </div>

        <!-- Name and Custom Badge -->
        <div class="text-center">
          <h2 class="text-2xl font-bold mb-1">{{ exerciseTemplate?.name }}</h2>
          <span
            v-if="exerciseTemplate?.isCustom"
            class="px-3 py-1 bg-purple-600/20 text-purple-300 text-xs rounded-full border border-purple-500/30"
          >
            Custom Exercise
          </span>
        </div>
      </div>

      <!-- Info Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <!-- Target Muscles -->
        <div v-if="exerciseTemplate?.targetMuscles?.length">
          <h3 class="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">
            Target Muscles
          </h3>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="muscle in exerciseTemplate.targetMuscles"
              :key="muscle"
              class="px-2 py-1 bg-blue-600/20 text-blue-300 text-xs rounded border border-blue-500/30 font-medium"
            >
              {{ muscle }}
            </span>
          </div>
        </div>
        <!-- Secondary Muscles -->
        <div v-if="exerciseTemplate?.secondaryMuscles?.length">
          <h3 class="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">
            Secondary Muscles
          </h3>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="muscle in exerciseTemplate.secondaryMuscles"
              :key="muscle"
              class="px-2 py-1 bg-gray-500/20 text-gray-300 text-xs rounded border border-gray-500/30 font-medium"
            >
              {{ muscle }}
            </span>
          </div>
        </div>
        <!-- Body Parts -->
        <div v-if="exerciseTemplate?.bodyParts?.length">
          <h3 class="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">
            Body Parts
          </h3>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="part in exerciseTemplate.bodyParts"
              :key="part"
              class="px-2 py-1 bg-green-600/20 text-green-300 text-xs rounded border border-green-500/30 font-medium"
            >
              {{ part }}
            </span>
          </div>
        </div>
        <!-- Equipment -->
        <div v-if="exerciseTemplate?.equipments?.length">
          <h3 class="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">
            Equipment
          </h3>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="eq in exerciseTemplate.equipments"
              :key="eq"
              class="px-2 py-1 bg-yellow-600/20 text-yellow-200 text-xs rounded border border-yellow-500/30 font-medium"
            >
              {{ eq }}
            </span>
          </div>
        </div>
      </div>

      <!-- Instructions -->
      <div v-if="exerciseTemplate?.instructions" class="mt-8">
        <h3 class="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">
          Instructions
        </h3>
        <div
          class="prose prose-invert prose-sm max-w-none text-gray-300 leading-relaxed whitespace-pre-line"
        >
          {{ exerciseTemplate.instructions }}
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import type { ExerciseTemplate } from '@/models/ExerciseTemplateModel'
import { ExerciseTemplateService } from '@/services/ExerciseTemplateService'
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'

const exerciseTemplateService = new ExerciseTemplateService()
const route = useRoute()
const exerciseTemplate = ref<ExerciseTemplate>()

onMounted(async () => {
  exerciseTemplate.value = await exerciseTemplateService.getById(Number(route.params.id))
})
</script>

<style scoped>
.prose {
  line-height: 1.7;
}
</style>
