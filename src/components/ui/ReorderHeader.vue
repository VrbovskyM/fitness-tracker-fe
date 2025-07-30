<!-- Reusable Reorder Header Component -->
<template>
    <div v-if="modelValue" class="mb-4 p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg">
        <div class="flex items-center justify-between">
            <div>
                <div class="flex items-center gap-2 text-blue-400 mb-1">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                    </svg>
                    <span class="font-medium">{{ title }}</span>
                </div>
                <p class="text-blue-300/70 text-sm">{{ description }}</p>
            </div>
            <button @click="exitReorderMode"
                class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
                {{ buttonText }}
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
interface Props {
    modelValue: boolean // v-model for reorder mode state
    title?: string
    description?: string
    buttonText?: string
}

const props = withDefaults(defineProps<Props>(), {
    title: 'Reorder Mode Active',
    description: 'Drag items to reorder them',
    buttonText: 'Done'
})

const emit = defineEmits<{
    'update:modelValue': [value: boolean]
}>()

const exitReorderMode = () => {
    emit('update:modelValue', false)
}
</script>
