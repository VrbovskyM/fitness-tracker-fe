<template>
  <!-- Main Card -->
  <div class="min-h-screen bg-gray-900">
    <!-- Header Section -->
    <div class="p-4 sm:p-6">
      <div class="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
        <!-- Exercise Image -->
        <div class="relative group">
          <div
            class="w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32 rounded-xl overflow-hidden border border-gray-700/50 bg-gray-800/80 shadow-lg flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
          >
            <img
              v-if="exerciseTemplate?.gifUrl"
              :src="exerciseTemplate.gifUrl"
              :alt="exerciseTemplate.name"
              class="w-full h-full object-contain"
            />
            <div v-else class="w-full h-full flex items-center justify-center">
              <svg
                class="w-8 h-8 sm:w-12 sm:h-12 text-gray-500"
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
        </div>

        <!-- Name and Badge -->
        <div class="text-center sm:text-left flex-1">
          <h1
            class="text-xl sm:text-2xl md:text-3xl font-bold mb-2 sm:mb-3 bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent leading-tight"
          >
            {{ exerciseTemplate?.name }}
          </h1>
          <div class="flex justify-center sm:justify-start">
            <span
              v-if="exerciseTemplate?.isCustom"
              class="inline-flex items-center px-2 py-1 bg-gradient-to-r from-purple-600/30 to-pink-600/30 text-purple-200 text-xs rounded-full border border-purple-500/40 font-medium shadow-sm"
            >
              <svg class="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path
                  d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
                />
              </svg>
              Custom
            </span>
            <span
              v-else
              class="inline-flex items-center px-2 py-1 bg-gradient-to-r from-blue-600/30 to-cyan-600/30 text-blue-200 text-xs rounded-full border border-blue-500/40 font-medium shadow-sm"
            >
              <svg class="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fill-rule="evenodd"
                  d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clip-rule="evenodd"
                />
              </svg>
              System
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Content Section -->
    <div class="px-4 sm:px-6 pb-6">
      <!-- Info Grid -->
      <div class="space-y-3 mb-6">
        <!-- Target Muscles -->
        <div v-if="exerciseTemplate?.targetMuscles?.length" class="space-y-1.5">
          <h3 class="text-xs font-medium text-blue-300 uppercase tracking-wide opacity-75">
            Primary Muscles
          </h3>
          <div class="flex flex-wrap gap-1">
            <span
              v-for="muscle in exerciseTemplate.targetMuscles"
              :key="muscle"
              class="inline-block px-2 py-0.5 bg-blue-600/20 text-blue-200 text-xs rounded border border-blue-500/30 font-medium"
            >
              {{ muscle }}
            </span>
          </div>
        </div>

        <!-- Secondary Muscles -->
        <div v-if="exerciseTemplate?.secondaryMuscles?.length" class="space-y-1.5">
          <h3 class="text-xs font-medium text-gray-400 uppercase tracking-wide opacity-75">
            Secondary Muscles
          </h3>
          <div class="flex flex-wrap gap-1">
            <span
              v-for="muscle in exerciseTemplate.secondaryMuscles"
              :key="muscle"
              class="inline-block px-2 py-0.5 bg-gray-600/20 text-gray-200 text-xs rounded border border-gray-500/30 font-medium"
            >
              {{ muscle }}
            </span>
          </div>
        </div>

        <!-- Body Parts & Equipment Row -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <!-- Body Parts -->
          <div v-if="exerciseTemplate?.bodyParts?.length" class="space-y-1.5">
            <h3 class="text-xs font-medium text-green-400 uppercase tracking-wide opacity-75">
              Body Parts
            </h3>
            <div class="flex flex-wrap gap-1">
              <span
                v-for="part in exerciseTemplate.bodyParts"
                :key="part"
                class="inline-block px-2 py-0.5 bg-green-600/20 text-green-200 text-xs rounded border border-green-500/30 font-medium"
              >
                {{ part }}
              </span>
            </div>
          </div>

          <!-- Equipment -->
          <div v-if="exerciseTemplate?.equipments?.length" class="space-y-1.5">
            <h3 class="text-xs font-medium text-yellow-400 uppercase tracking-wide opacity-75">
              Equipment
            </h3>
            <div class="flex flex-wrap gap-1">
              <span
                v-for="eq in exerciseTemplate.equipments"
                :key="eq"
                class="inline-block px-2 py-0.5 bg-yellow-600/20 text-yellow-200 text-xs rounded border border-yellow-500/30 font-medium"
              >
                {{ eq }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Instructions Section -->
      <div v-if="exerciseTemplate?.instructions" class="bg-gray-800/40 rounded-lg p-4 border border-gray-700/50">
        <div class="flex items-center mb-3">
          <svg class="w-4 h-4 mr-2 text-indigo-400" fill="currentColor" viewBox="0 0 20 20">
            <path
              fill-rule="evenodd"
              d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
              clip-rule="evenodd"
            />
          </svg>
          <h3 class="text-sm font-semibold text-indigo-300 uppercase tracking-wide">
            Instructions
          </h3>
        </div>

        <!-- Custom Exercise Instructions (String) -->
        <div
          v-if="exerciseTemplate.isCustom"
          class="text-gray-200 text-sm leading-relaxed"
        >
          <p class="whitespace-pre-line">{{ exerciseTemplate.instructions }}</p>
        </div>

        <!-- System Exercise Instructions (Array) -->
        <div v-else class="space-y-3">
          <div
            v-for="(instruction, index) in parseInstructions(exerciseTemplate.instructions)"
            :key="index"
            class="flex items-start gap-3"
          >
            <!-- Step Number -->
            <div
              class="flex-shrink-0 w-6 h-6 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-xs"
            >
              {{ index + 1 }}
            </div>

            <!-- Step Content -->
            <div class="flex-1 pt-0.5">
              <p class="text-gray-200 leading-relaxed text-sm">
                {{ instruction }}
              </p>
            </div>
          </div>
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

const parseInstructions = (instructions: string[] | string): string[] => {
  if (Array.isArray(instructions)) {
    return instructions.map((instruction) => {
      // Remove "Step:X " prefix if it exists
      return instruction.replace(/^Step:\d+\s+/, '').trim()
    })
  }
  // If it's a string, return as single item array
  return [instructions]
}
</script>

<style scoped>
/* Subtle animation for the entire view */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.min-h-screen {
  animation: fadeInUp 0.4s ease-out;
}
</style>