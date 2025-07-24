<template>
    <div style="margin-bottom: 1.5rem;"
        class="border border-gray-700 rounded-2xl p-5 hover:border-blue-500/50 transition-all duration-300 cursor-pointer hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-500/10"
        @click="$emit('click')">
        <!-- Header -->
        <div class="flex justify-between items-start mb-3">
            <div class="flex-1">
                <h3 class="text-lg font-semibold text-white mb-1">{{ workout.name }}</h3>
            </div>

            <!-- Menu Button -->
            <button @click.stop="showMenu = !showMenu"
                class="text-gray-400 hover:text-gray-300 p-1 rounded-lg hover:bg-gray-700 transition-colors">
                ⋯
            </button>
        </div>

        <!-- Note -->
        <p class="text-gray-400 text-sm mb-4 leading-relaxed">
            {{ workout.note }}
        </p>

        <!-- Stats -->
        <div class="flex justify-between items-center pt-3 border-t border-gray-700">
            <div class="flex items-center gap-2">
                <div class="text-sm font-medium text-purple-400">{{ workout.daysCount }} Days</div>
                <div class="w-1 h-1 bg-gray-600 rounded-full"></div>
                <div class="text-sm font-medium text-blue-400">{{ workout.exercisesCount }} Exercises</div>
            </div>
        </div>

        <!-- Dropdown Menu (if needed) -->
        <div v-if="showMenu"
            class="absolute right-5 top-16 bg-gray-700 rounded-lg shadow-lg border border-gray-600 py-1 z-10">
            <button @click.stop="$emit('edit')"
                class="block w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-gray-600">
                Edit
            </button>
            <button @click.stop="$emit('delete')"
                class="block w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-gray-600">
                Delete
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { Workout } from '@/types'

interface Props {
    workout: Workout
}

defineProps<Props>()

defineEmits<{
    click: []
    edit: []
    delete: []
}>()

const showMenu = ref(false)
</script>