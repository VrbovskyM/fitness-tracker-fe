<template>
  <div class="-mb-1 fixed bottom-0 left-0 right-0 bg-main">
    <div class="flex items-center justify-around py-1 px-4 max-w-2xl mx-auto bg-main">
      <!-- My Training Plans -->
      <router-link
        to="/training-plans"
        class="rounded-md p-1 transition-colors"
        :class="
          isActiveRoute(['/training-plans', '/training-plan/:id'])
            ? 'bg-accent-muted text-accent'
            : 'text-muted hover:text-secondary hover:bg-surface'
        "
      >
        <DumbbellIcon
          :class-name="`w-7.5 h-7.5 ${isActiveRoute(['/training-plans', '/training-plan/:id']) ? 'text-accent-stats' : 'text-muted hover:text-secondary'}`"
        />
      </router-link>

      <router-link
        to="/logs"
        class="rounded-md p-1 transition-colors"
        :class="
          isActiveRoute('/logs')
            ? 'bg-accent-muted text-accent'
            : 'text-muted hover:text-secondary hover:bg-surface'
        "
      >
        <DiscoverIcon
          :class-name="`w-7.5 h-7.5 ${isActiveRoute('/logs') ? 'text-accent-stats' : 'text-muted hover:text-secondary'}`"
        />
      </router-link>

      <!-- Library Exercises -->
      <router-link
        to="/library"
        class="rounded-md p-1 transition-colors"
        :class="
          isActiveRoute('/library')
            ? 'bg-accent-muted text-accent'
            : 'text-muted hover:text-secondary hover:bg-surface'
        "
      >
        <LibraryIcon
          :class-name="`w-7.5 h-7.5 ${isActiveRoute('/library') ? 'text-accent-stats' : 'text-muted hover:text-secondary'}`"
        />
      </router-link>

      <router-link
        to="/profile"
        class="rounded-md p-1 transition-colors"
        :class="
          isActiveRoute('/profile')
            ? 'bg-accent-muted text-accent'
            : 'text-muted hover:text-secondary hover:bg-surface'
        "
      >
        <ProfileIcon
          :class-name="`w-7.5 h-7.5 ${isActiveRoute('/profile') ? 'text-accent-stats' : 'text-muted hover:text-secondary'}`"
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
