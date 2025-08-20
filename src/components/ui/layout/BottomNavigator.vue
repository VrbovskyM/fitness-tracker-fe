<template>
    <div class=" mb-0 fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-700 z-30 mt-4">
        <div class="flex items-center justify-around py-2 px-4 max-w-2xl mx-auto">
            <!-- My Training Plans -->
            <router-link to="/training-plans" class="p-2 rounded-lg transition-colors"
                :class="isActiveRoute('/training-plans') ? 'bg-blue-900/30 text-blue-400' : 'text-gray-400 hover:text-gray-300 hover:bg-gray-800'">
                <DumbbellIcon :class-name="'w-6 h-6'" />
            </router-link>

            
            <router-link to="/logs" class="p-2 rounded-lg transition-colors"
                :class="isActiveRoute('/logs') ? 'bg-blue-900/30 text-blue-400' : 'text-gray-400 hover:text-gray-300 hover:bg-gray-800'">
                <DiscoverIcon :class-name="'w-6 h-6'" />
            </router-link>

            <!-- Library Exercises -->
            <router-link to="/library" class="p-2 rounded-lg transition-colors"
                :class="isActiveRoute('/library') ? 'bg-blue-900/30 text-blue-400' : 'text-gray-400 hover:text-gray-300 hover:bg-gray-800'">
                <DiscoverIcon :class-name="'w-6 h-6'" />
            </router-link>

        </div>
    </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import { DumbbellIcon, DiscoverIcon } from '@/components/icons'

const route = useRoute()

const isActiveRoute = (path: string): boolean => {
    return route.path.startsWith(path)
}
</script>