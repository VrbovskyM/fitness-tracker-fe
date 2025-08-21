<template>
  <div class="bg-gray-900 text-white min-h-screen">

    <div class="max-w-4xl mx-auto ">
      <!-- Exercise Card -->
      <div class=" rounded-lg shadow-sm">
        <div class="flex flex-col lg:flex-row gap-6">
          <!-- Exercise Image -->
          <div class="lg:w-1/3 flex-shrink-0">
            <div class="aspect-square bg-gray-800/50 rounded-lg overflow-hidden border border-gray-600/30">
              <img 
                v-if="exercise.imageUrl" 
                :src="exercise.imageUrl" 
                :alt="exercise.name"
                class="w-full h-full object-cover"
              />
              <div v-else class="w-full h-full flex items-center justify-center">
                <svg class="w-20 h-20 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" 
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                </svg>
              </div>
            </div>
          </div>
          
          <!-- Exercise Info -->
          <div class="lg:w-2/3 space-y-4">
            <!-- Exercise Name -->
            <div>
              <h2 class="text-3xl font-bold text-white mb-3">{{ exercise.name }}</h2>
              
              <!-- Custom Exercise Badge -->
              <div v-if="exercise.isCustom" class="mb-4">
                <span class="px-3 py-1 bg-purple-600/20 text-purple-300 text-sm rounded-full border border-purple-500/30">
                  Custom Exercise
                </span>
              </div>
            </div>

            <!-- Muscle Groups -->
            <div v-if="exercise.muscleGroups?.length">
              <h3 class="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider">Target Muscles</h3>
              <div class="flex flex-wrap gap-2">
                <span 
                  v-for="muscle in exercise.muscleGroups" 
                  :key="muscle.id"
                  class="px-3 py-2 bg-gradient-to-r from-blue-600/20 to-blue-500/20 text-blue-300 text-sm rounded-lg border border-blue-500/30 font-medium"
                >
                  {{ muscle.name }}
                </span>
              </div>
            </div>

            <!-- Description -->
            <div v-if="exercise.description">
              <h3 class="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wider">Description</h3>
              <div 
                class="prose prose-invert prose-sm max-w-none text-gray-300 leading-relaxed"
                v-html="renderMarkdown(exercise.description)"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
interface MuscleGroup {
  id: number
  name: string
}

interface ExerciseTemplate {
  id: number
  userId?: number
  imageUrl?: string
  name: string
  description?: string
  muscleGroups?: MuscleGroup[]
  isCustom: boolean
}

// Props
const props = defineProps<{
  exercise: ExerciseTemplate
}>()

// Dummy data for preview
const dummyExercise: ExerciseTemplate = {
  id: 1,
  name: "Barbell Bench Press",
  description: `# Overview
The **barbell bench press** is a fundamental compound exercise that primarily targets the *chest muscles* while also engaging the shoulders and triceps.

## Proper Form
- Keep your **feet flat** on the ground
- Maintain a *slight arch* in your lower back
- Grip the bar with hands slightly wider than shoulder-width
- Lower the bar to your chest with control

### Key Points
- Always use a spotter when lifting heavy
- Start with lighter weight to master the technique
- Focus on \`controlled movements\` rather than speed

## Benefits
- Builds upper body strength
- Improves pushing power
- Enhances muscle coordination`,
  imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
  muscleGroups: [
    { id: 1, name: "Chest" },
    { id: 2, name: "Shoulders" },
    { id: 3, name: "Triceps" }
  ],
  isCustom: false
}

// Use dummy data if no exercise prop provided
const exercise = props.exercise || dummyExercise

// Simple markdown renderer for basic formatting
const renderMarkdown = (text: string): string => {
  if (!text) return ''
  
  let html = text
  
  // Headers (must be processed first, before line breaks)
  html = html.replace(/^### (.*$)/gim, '<h3 class="text-lg font-semibold text-white mt-4 mb-2">$1</h3>')
  html = html.replace(/^## (.*$)/gim, '<h2 class="text-xl font-semibold text-white mt-4 mb-2">$1</h2>')
  html = html.replace(/^# (.*$)/gim, '<h1 class="text-2xl font-bold text-white mt-4 mb-3">$1</h1>')
  
  // Lists (process before line breaks)
  html = html.replace(/^[\-\*] (.*$)/gim, '<li class="ml-4 mb-1 list-disc">$1</li>')
  
  // Bold text **text** or __text__
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-white">$1</strong>')
  html = html.replace(/__(.*?)__/g, '<strong class="font-semibold text-white">$1</strong>')
  
  // Italic text *text* or _text_ (must be after bold)
  html = html.replace(/(?<!\*)\*([^\*]+?)\*(?!\*)/g, '<em class="italic text-gray-200">$1</em>')
  html = html.replace(/(?<!_)_([^_]+?)_(?!_)/g, '<em class="italic text-gray-200">$1</em>')
  
  // Code `code`
  html = html.replace(/`(.*?)`/g, '<code class="bg-gray-800 px-2 py-1 rounded text-sm text-gray-100 font-mono">$1</code>')
  
  // Line breaks (last)
  html = html.replace(/\n\n/g, '</p><p class="mb-4">')
  html = html.replace(/\n/g, '<br>')
  
  // Wrap in paragraph tags
  html = '<p class="mb-4">' + html + '</p>'
  
  return html
}
</script>

<style scoped>
.prose {
  line-height: 1.7;
}

.prose h1, .prose h2, .prose h3 {
  margin-top: 1.5rem;
  margin-bottom: 0.5rem;
}

.prose p {
  margin-bottom: 1rem;
}

.prose strong {
  color: #f3f4f6;
  font-weight: 600;
}

.prose em {
  color: #d1d5db;
  font-style: italic;
}

.prose code {
  background-color: rgba(31, 41, 55, 0.6);
  padding: 0.125rem 0.25rem;
  border-radius: 0.25rem;
  font-size: 0.875rem;
  color: #e5e7eb;
}
</style>