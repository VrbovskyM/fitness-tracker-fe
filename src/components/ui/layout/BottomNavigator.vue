<template>
  <div class="mb-0 fixed bottom-0 left-0 right-0 bg-gray-900  z-30 mt-4">
    <div class="flex items-center justify-around py-1 px-4 max-w-2xl mx-auto">
      <!-- My Training Plans -->
      <router-link
        to="/training-plans"
        class="rounded-lg transition-colors"
      >
        <DumbbellIcon
          :class-name="`w-7 h-7 ${isActiveRoute('/training-plans') ? 'text-blue-400' : 'text-gray-400 hover:text-gray-300'}`"
        />
      </router-link>

      <router-link
        to="/logs"
        class="rounded-lg transition-colors"
      >
        <DiscoverIcon
          :class-name="`w-7 h-7 ${isActiveRoute('/logs') ? 'text-blue-400' : 'text-gray-400 hover:text-gray-300'}`"
        />
      </router-link>

      <!-- Library Exercises -->
      <router-link
        to="/library"
        class="rounded-lg transition-colors"
      >
        <LibraryIcon
          :class-name="`w-7 h-7 ${isActiveRoute('/library') ? 'text-blue-400' : 'text-gray-400 hover:text-gray-300'}`"
        />
      </router-link>

      <router-link
        to="/profile"
        class="rounded-lg transition-colors"
      >
        <ProfileIcon
          :class-name="`w-7 h-7 ${isActiveRoute('/profile') ? 'text-blue-400' : 'text-gray-400 hover:text-gray-300'}`"
        />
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
