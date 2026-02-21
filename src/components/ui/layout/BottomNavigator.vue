<template>
  <div class="-mb-1 fixed bottom-0 left-0 right-0 bg-gray-900">
    <div class="flex items-center justify-around py-1 px-4 max-w-2xl mx-auto bg-gray-900">
      <!-- My Training Plans -->
      <router-link
        to="/training-plans"
        class="rounded-md p-1 transition-colors"
        :class="
          isActiveRoute(['/training-plans', '/training-plan/:id'])
            ? 'bg-blue-900/30 text-blue-400'
            : 'text-gray-400 hover:text-gray-300 hover:bg-gray-800'
        "
      >
        <DumbbellIcon
          :class-name="`w-7.5 h-7.5 ${isActiveRoute(['/training-plans', '/training-plan/:id']) ? 'text-blue-400' : 'text-gray-400 hover:text-gray-300'}`"
        />
      </router-link>

      <router-link
        to="/logs"
        class="rounded-md p-1 transition-colors"
        :class="
          isActiveRoute('/logs')
            ? 'bg-blue-900/30 text-blue-400'
            : 'text-gray-400 hover:text-gray-300 hover:bg-gray-800'
        "
      >
        <DiscoverIcon
          :class-name="`w-7.5 h-7.5 ${isActiveRoute('/logs') ? 'text-blue-400' : 'text-gray-400 hover:text-gray-300'}`"
        />
      </router-link>

      <!-- Library Exercises -->
      <router-link
        to="/library"
        class="rounded-md p-1 transition-colors"
        :class="
          isActiveRoute('/library')
            ? 'bg-blue-900/30 text-blue-400'
            : 'text-gray-400 hover:text-gray-300 hover:bg-gray-800'
        "
      >
        <LibraryIcon
          :class-name="`w-7.5 h-7.5 ${isActiveRoute('/library') ? 'text-blue-400' : 'text-gray-400 hover:text-gray-300'}`"
        />
      </router-link>

      <router-link
        to="/profile"
        class="rounded-md p-1 transition-colors"
        :class="
          isActiveRoute('/profile')
            ? 'bg-blue-900/30 text-blue-400'
            : 'text-gray-400 hover:text-gray-300 hover:bg-gray-800'
        "
      >
        <ProfileIcon
          :class-name="`w-7.5 h-7.5 ${isActiveRoute('/profile') ? 'text-blue-400' : 'text-gray-400 hover:text-gray-300'}`"
        />
      </router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { useRoute } from 'vue-router'
import { DumbbellIcon, DiscoverIcon } from '@/components/icons'

// ======================
// COMPOSABLES & SERVICES
// ======================
const route = useRoute()

// ======================
// METHODS
// ======================
const isActiveRoute = (paths: string | string[]): boolean => {
  const current = route.path
  const match = (p: string) => {
    if (p.includes(':')) {
      const regex = new RegExp('^' + p.replace(/:[^/]+/g, '[^/]+') + '$')
      return regex.test(current)
    }
    return current.startsWith(p)
  }
  if (Array.isArray(paths)) {
    return paths.some(match)
  }
  return match(paths)
}
</script>
