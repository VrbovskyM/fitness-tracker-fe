<template>
    <svg :class="className" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
        <circle cx="11" cy="8" r="2" />
        <circle cx="8" cy="14" r="2" />
        <circle cx="14" cy="14" r="2" />
    </svg>
</template>

<script setup lang="ts">
interface Props {
    className?: string
}

withDefaults(defineProps<Props>(), {
    className: 'w-6 h-6'
})
</script>
