<template>
    <div class="text-center">
        <h2 class="text-xl font-semibold text-white mb-2">
            {{ props.title }}
        </h2>
        <p class="text-gray-400 text-sm">
            {{ props.subtitle }}
        </p>
    </div>
</template>

<script setup lang="ts">
import { defineProps } from 'vue'

const props = withDefaults(defineProps<{
    title?: string
    subtitle?: string
}>(), {
    title: '',
    subtitle: ''
})
</script>
