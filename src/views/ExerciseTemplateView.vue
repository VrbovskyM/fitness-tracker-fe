<template>
  <!-- Main Card -->
  <div class="">
    <!-- Header Section -->
    <div class="relative0 p-8">
      <div class="flex flex-col lg:flex-row items-center gap-6">
        <!-- Exercise Image -->
        <div class="relative group">
          <div
            class="w-32 h-32 lg:w-40 lg:h-40 rounded-2xl overflow-hidden border-2 border-gray-600/30 bg-gray-800/80 shadow-lg flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
          >
            <img
              v-if="exerciseTemplate?.gifUrl"
              :src="exerciseTemplate.gifUrl"
              :alt="exerciseTemplate.name"
              class="w-full h-full object-contain"
            />
            <div v-else class="w-full h-full flex items-center justify-center">
              <svg
                class="w-16 h-16 text-gray-500"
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
          <!-- Glow effect -->
          <div
            class="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/20 to-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10 blur-xl"
          ></div>
        </div>

        <!-- Name and Badge -->
        <div class="text-center lg:text-left flex-1">
          <h1
            class="text-3xl lg:text-4xl font-bold mb-3 bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent"
          >
            {{ exerciseTemplate?.name }}
          </h1>
          <div class="flex justify-center lg:justify-start">
            <span
              v-if="exerciseTemplate?.isCustom"
              class="inline-flex items-center px-4 py-2 bg-gradient-to-r from-purple-600/30 to-pink-600/30 text-purple-200 text-sm rounded-full border border-purple-500/40 font-medium shadow-lg"
            >
              <svg class="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path
                  d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
                />
              </svg>
              Custom Exercise
            </span>
            <span
              v-else
              class="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-600/30 to-cyan-600/30 text-blue-200 text-sm rounded-full border border-blue-500/40 font-medium shadow-lg"
            >
              <svg class="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fill-rule="evenodd"
                  d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clip-rule="evenodd"
                />
              </svg>
              System Exercise
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Content Section -->
    <div class="p-8">
      <!-- Info Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        <!-- Target Muscles -->
        <div v-if="exerciseTemplate?.targetMuscles?.length" class="space-y-3">
          <h3 class="text-sm font-bold text-gray-300 uppercase tracking-wider flex items-center">
            <svg class="w-4 h-4 mr-2 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Primary Muscles
          </h3>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="muscle in exerciseTemplate.targetMuscles"
              :key="muscle"
              class="inline-flex items-center px-3 py-2 bg-gradient-to-r from-blue-600/25 to-blue-700/25 text-blue-200 text-sm rounded-md border border-blue-500/40 font-medium hover:from-blue-600/35 hover:to-blue-700/35 transition-all duration-200 shadow-sm"
            >
              {{ muscle }}
            </span>
          </div>
        </div>

        <!-- Secondary Muscles -->
        <div v-if="exerciseTemplate?.secondaryMuscles?.length" class="space-y-3">
          <h3 class="text-sm font-bold text-gray-300 uppercase tracking-wider flex items-center">
            <svg class="w-4 h-4 mr-2 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
              <path
                fill-rule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clip-rule="evenodd"
              />
            </svg>
            Secondary Muscles
          </h3>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="muscle in exerciseTemplate.secondaryMuscles"
              :key="muscle"
              class="inline-flex items-center px-3 py-2 bg-gradient-to-r from-gray-600/25 to-gray-700/25 text-gray-200 text-sm rounded-md border border-gray-500/40 font-medium hover:from-gray-600/35 hover:to-gray-700/35 transition-all duration-200 shadow-sm"
            >
              {{ muscle }}
            </span>
          </div>
        </div>

        <!-- Body Parts -->
        <div v-if="exerciseTemplate?.bodyParts?.length" class="space-y-3">
          <h3 class="text-sm font-bold text-gray-300 uppercase tracking-wider flex items-center">
            <svg class="w-4 h-4 mr-2 text-green-400" fill="currentColor" viewBox="0 0 20 20">
              <path
                d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z"
              />
            </svg>
            Body Parts
          </h3>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="part in exerciseTemplate.bodyParts"
              :key="part"
              class="inline-flex items-center px-3 py-2 bg-gradient-to-r from-green-600/25 to-green-700/25 text-green-200 text-sm rounded-md border border-green-500/40 font-medium hover:from-green-600/35 hover:to-green-700/35 transition-all duration-200 shadow-sm"
            >
              {{ part }}
            </span>
          </div>
        </div>

        <!-- Equipment -->
        <div v-if="exerciseTemplate?.equipments?.length" class="space-y-3">
          <h3 class="text-sm font-bold text-gray-300 uppercase tracking-wider flex items-center">
            <svg class="w-4 h-4 mr-2 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
              <path
                fill-rule="evenodd"
                d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z"
                clip-rule="evenodd"
              />
            </svg>
            Equipment
          </h3>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="eq in exerciseTemplate.equipments"
              :key="eq"
              class="inline-flex items-center px-3 py-2 bg-gradient-to-r from-yellow-600/25 to-orange-600/25 text-yellow-200 text-sm rounded-md border border-yellow-500/40 font-medium hover:from-yellow-600/35 hover:to-orange-600/35 transition-all duration-200 shadow-sm"
            >
              {{ eq }}
            </span>
          </div>
        </div>
      </div>

      <!-- Instructions Section -->
      <div v-if="exerciseTemplate?.instructions" class="space-y-4">
        <h3 class="text-sm font-bold text-gray-300 uppercase tracking-wider flex items-center">
          <svg class="w-4 h-4 mr-2 text-indigo-400" fill="currentColor" viewBox="0 0 20 20">
            <path
              fill-rule="evenodd"
              d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
              clip-rule="evenodd"
            />
          </svg>
          Instructions
        </h3>

        <div class="bg-gray-700/40 rounded-xl p-4 border border-gray-600/30 shadow-inner">
          <!-- Custom Exercise Instructions (String) -->
          <div
            v-if="exerciseTemplate.isCustom"
            class="prose prose-invert prose-sm max-w-none text-gray-200 leading-relaxed"
          >
            <p class="whitespace-pre-line">{{ exerciseTemplate.instructions }}</p>
          </div>

          <!-- System Exercise Instructions (Array) -->
          <div v-else class="space-y-4">
            <div
              v-for="(instruction, index) in parseInstructions(exerciseTemplate.instructions)"
              :key="index"
              class="flex items-start gap-4 group"
            >
              <!-- Step Number -->
              <div
                class="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg group-hover:scale-110 transition-transform duration-200"
              >
                {{ index + 1 }}
              </div>

              <!-- Step Content -->
              <div class="flex-1 pt-1">
                <p class="text-gray-200 leading-relaxed text-sm lg:text-base">
                  {{ instruction }}
                </p>
              </div>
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
.prose {
  line-height: 1.7;
}

/* Custom scrollbar for better aesthetics */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: rgba(55, 65, 81, 0.1);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb {
  background: rgba(156, 163, 175, 0.3);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(156, 163, 175, 0.5);
}

/* Subtle animation for the entire card */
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

.bg-gray-800\/60 {
  animation: fadeInUp 0.6s ease-out;
}
</style>
