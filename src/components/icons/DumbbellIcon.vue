<template>
    <svg :class="className" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M6 6h2v12H6V6zm10 0h2v12h-2V6zM8 9h8v6H8V9zm-2-1V6a1 1 0 011-1h10a1 1 0 011 1v2m-12 6v2a1 1 0 001 1h10a1 1 0 001-1v-2" />
        <!-- Dumbbell weights -->
        <rect x="4" y="8" width="2" height="8" rx="1" />
        <rect x="18" y="8" width="2" height="8" rx="1" />
        <!-- Handle -->
        <rect x="8" y="10" width="8" height="4" rx="1" />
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
