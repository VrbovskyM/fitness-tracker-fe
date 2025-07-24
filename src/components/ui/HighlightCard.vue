<template>
    <div :class="cardClasses">
        <!-- Icon -->
        <div v-if="$slots.icon" :class="colors.icon" class="mb-3">
            <slot name="icon" />
        </div>

        <!-- Header -->
        <div class="flex justify-between items-start mb-2">
            <h3 :class="colors.text" class="font-semibold text-lg">
                {{ title }}
            </h3>
        </div>

        <!-- Description -->
        <p v-if="description" :class="colors.descText" class="text-sm leading-relaxed">
            {{ description }}
        </p>

        <!-- Content Slot -->
        <div v-if="$slots.default" class="mt-3">
            <slot />
        </div>

        <!-- Actions Slot -->
        <div v-if="$slots.actions" class="mt-4 flex gap-2">
            <slot name="actions" />
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useTheme, type ColorVariant } from '@/composables/useTheme.ts'

interface Props {
    title: string
    description?: string
    count?: number | string
    color?: ColorVariant
    clickable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
    description: '',
    count: undefined,
    color: 'default',
    clickable: false
})

defineEmits<{
    click: [event: MouseEvent]
}>()

const { getHighlightCardColors } = useTheme()

const colors = computed(() => getHighlightCardColors(props.color))

const cardClasses = computed(() => {
    const baseClasses = `p-5 rounded-2xl border transition-all duration-300 ${colors.value.bg} ${colors.value.border}`

    if (props.clickable) {
        return `${baseClasses} cursor-pointer hover:scale-105 hover:shadow-lg`
    }

    return baseClasses
})
</script>
