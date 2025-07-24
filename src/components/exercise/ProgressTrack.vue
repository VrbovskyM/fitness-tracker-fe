<template>
    <div class="bg-gray-800/40 rounded p-1.5 mb-1 border border-gray-700/50">
        <!-- First Row: Set name and main inputs -->
        <div class="flex gap-2 items-center mb-1.5">
            <div class="font-medium text-white text-xs flex-1 truncate">{{ track.name }}</div>

            <div class="flex gap-1.5 items-center">
                <div class="w-14">
                    <input type="number" :value="track.weight || ''" @input="updateWeight($event.target.value)"
                        class="w-full bg-gray-700 text-white text-xs font-normal px-2 py-1 rounded border border-gray-600 focus:border-blue-500 focus:outline-none text-center"
                        placeholder="0" />
                </div>
                <span class="text-gray-400 text-xs">kg</span>

                <span class="text-gray-400 text-xs">×</span>

                <div class="w-10">
                    <input type="number" :value="track.reps || ''" @input="updateReps($event.target.value)"
                        class="w-full bg-gray-700 text-white text-xs font-normal px-2 py-1 rounded border border-gray-600 focus:border-blue-500 focus:outline-none text-center"
                        placeholder="0" />
                </div>
                <span class="text-gray-400 text-xs">reps</span>
                <button @click="$emit('save')"
                    class="w-10 h-6 bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105">
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                    </svg>
                </button>
            </div>
        </div>

        <!-- Second Row: Note and action -->
        <div class="flex gap-2 items-center">
            <input type="text" :value="track.note || ''" @input="updateNote($event.target.value)"
                class="flex-1 bg-gray-700 text-white text-xs font-normal px-2 py-1 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                placeholder="Add note..." />

            <!-- <button @click="$emit('save')"
                class="w-8 h-6 bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105">
                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
            </button> -->
        </div>

    </div>
</template>

<script setup>
import { computed } from 'vue'
import { useTheme } from '@/composables/useTheme'

const { getSecondaryButtonColors, getPrimaryButtonColors } = useTheme()

const props = defineProps({
    track: {
        type: Object,
        required: true
    }
})

defineEmits(['edit', 'delete', 'save', 'update:weight', 'update:reps', 'update:note'])

const updateWeight = (value) => {
    $emit('update:weight', Number(value) || 0)
}

const updateReps = (value) => {
    $emit('update:reps', Number(value) || 0)
}

const updateNote = (value) => {
    $emit('update:note', value)
}
</script>