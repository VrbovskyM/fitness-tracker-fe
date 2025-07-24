<template>
    <nav
        class="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-sm bg-gray-800 border-t border-gray-700">
        <div class="flex justify-around items-center py-3 px-5">
            <NavItem icon="🏠" label="Home" :active="activeTab === 'home'" @click="navigateTo('/')" />
            <NavItem icon="💪" label="Workouts" :active="activeTab === 'workouts'"
                @click="navigateTo('/training-plans')" />
            <NavItem icon="📊" label="Progress" :active="activeTab === 'progress'" @click="navigateTo('/progress')" />
            <NavItem icon="⚙️" label="Settings" :active="activeTab === 'settings'" @click="navigateTo('/settings')" />
        </div>
    </nav>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { defineComponent, h } from 'vue'

defineProps({
    activeTab: {
        type: String,
        required: true
    }
})

const router = useRouter()

const navigateTo = (path) => {
    router.push(path)
}

// NavItem component using render function instead of template
const NavItem = defineComponent({
    props: ['icon', 'label', 'active'],
    emits: ['click'],
    setup(props, { emit }) {
        return () => h('button', {
            onClick: () => emit('click'),
            class: [
                'flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-colors min-w-16',
                props.active
                    ? 'bg-purple-500/20 text-purple-400'
                    : 'text-gray-400 hover:text-gray-300'
            ]
        }, [
            h('span', { class: 'text-xl' }, props.icon),
            h('span', { class: 'text-xs font-medium' }, props.label)
        ])
    }
})
</script>