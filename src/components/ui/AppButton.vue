<template>
    <button :class="buttonClasses" :disabled="disabled" @click="$emit('click', $event)">
        <slot />
    </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useTheme, type ButtonColorVariant } from '@/composables/useTheme.ts'
import { getAppButtonClasses, type ButtonVariant, type ButtonSize } from '@/config/theme.ts'

interface Props {
    variant?: ButtonVariant
    color?: ButtonColorVariant
    size?: ButtonSize
    disabled?: boolean
    useAppTheme?: boolean
}

const props = withDefaults(defineProps<Props>(), {
    variant: 'primary',
    color: 'blue',
    size: 'md',
    disabled: false,
    useAppTheme: true
})

defineEmits<{
    click: [event: MouseEvent]
}>()

const { getPrimaryButtonColors, getSecondaryButtonColors } = useTheme()

const buttonClasses = computed(() => {
    if (props.useAppTheme) {
        // Use app-specific theme
        return getAppButtonClasses(props.variant, props.size)
    } else {
        // Use generic color system
        const baseClasses = `font-medium rounded-lg transition-colors shadow-lg`

        const sizeClasses: Record<ButtonSize, string> = {
            sm: 'px-3 py-1.5 text-sm',
            md: 'px-4 py-2 text-sm',
            lg: 'px-6 py-3 text-base'
        }

        let colorClasses = ''
        if (props.variant === 'primary') {
            colorClasses = getPrimaryButtonColors(props.color)
        } else {
            colorClasses = getSecondaryButtonColors(props.color)
        }

        return `${baseClasses} ${sizeClasses[props.size]} ${colorClasses}`
    }
})
</script>
