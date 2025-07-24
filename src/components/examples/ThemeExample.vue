<!-- Example usage of the theme system -->
<template>
    <div class="p-6 space-y-6">
        <!-- Using HighlightCard with different colors -->
        <HighlightCard title="Workouts Completed" description="Total workouts finished this month" :count="24"
            color="blue" clickable @click="handleCardClick">
            <template #icon>
                <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            </template>
        </HighlightCard>

        <!-- Buttons using theme -->
        <div class="flex gap-3">
            <AppButton variant="primary">Primary Action</AppButton>
            <AppButton variant="secondary">Secondary Action</AppButton>
            <AppButton variant="accent">Accent Action</AppButton>
        </div>

        <!-- Buttons with generic colors -->
        <div class="flex gap-3">
            <AppButton variant="primary" color="green" :use-app-theme="false">Success</AppButton>
            <AppButton variant="primary" color="red" :use-app-theme="false">Danger</AppButton>
            <AppButton variant="secondary" color="purple" :use-app-theme="false">Purple</AppButton>
        </div>

        <!-- Different colored cards -->
        <div class="grid grid-cols-2 gap-4">
            <HighlightCard title="Calories Burned" :count="2450" color="red" />
            <HighlightCard title="Active Days" :count="18" color="green" />
            <HighlightCard title="Avg. Workout" :count="45" color="yellow" />
            <HighlightCard title="Personal Records" :count="7" color="purple" />
        </div>
    </div>
</template>

<script setup>
import HighlightCard from '@/components/ui/HighlightCard.vue'
import AppButton from '@/components/ui/AppButton.vue'

const handleCardClick = () => {
    console.log('Card clicked!')
}
</script>
