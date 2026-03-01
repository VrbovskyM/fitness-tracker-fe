<template>
  <div class="flex justify-end items-center mb-2">
    <span class="text-xs text-subtle">v{{ getAppVersion() }}</span>
  </div>
  <div class="p-4 space-y-6">
    <!-- Coming Soon Notice -->
    <div class="gradient-primary rounded-md p-4 border border-accent-subtle">
      <div class="flex items-center gap-3">
        <div class="flex-shrink-0">
          <svg class="w-6 h-6 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <div>
          <h3 class="font-medium text-primary text-sm mb-1">Coming Soon!</h3>
          <p class="text-muted text-xs leading-relaxed">
            Profile customization, cloud sync, detailed analytics, and more features are currently
            in development. Stay tuned for updates!
          </p>
        </div>
      </div>
    </div>
    <!-- Profile Image Section -->
    <div
      class="gradient-surface-br rounded-md p-6 border border-muted shadow-sm hover:shadow-md transition-all duration-200 hover:border-subtle"
    >
      <div class="flex items-center gap-4">
        <!-- Profile Image Placeholder -->
        <div class="relative">
          <div class="w-20 h-20 gradient-surface rounded-full flex items-center justify-center">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="text-muted"
            >
              <circle cx="12" cy="8.5" r="4" />
              <path d="M8 14c0-2.5 1.79-4 4-4s4 1.5 4 4v6H8v-6z" />
            </svg>
          </div>
          <!-- Upload indicator -->
          <div
            class="absolute -bottom-1 -right-1 w-6 h-6 bg-accent rounded-full flex items-center justify-center border-2 border-main"
          >
            <svg
              class="w-3 h-3 text-on-accent"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 6v6m0 0v6m0-6h6m-6 0H6"
              />
            </svg>
          </div>
        </div>

        <!-- Profile Info -->
        <div class="flex-1 space-y-2">
          <div class="relative">
            <AppInput
              type="text"
              size="lg"
              background="main"
              class="w-full"
              placeholder="Your Name"
              disabled
            />
            <label class="absolute -top-2.5 left-2 bg-surface px-1 text-xs text-muted">Name</label>
          </div>

          <div class="relative">
            <AppInput
              type="email"
              size="md"
              background="main"
              class="w-full"
              placeholder="your.email@example.com"
              disabled
            />
            <label class="absolute -top-2.5 left-2 bg-surface px-1 text-xs text-muted">Email</label>
          </div>
        </div>
      </div>
    </div>

    <!-- Settings Section -->
    <div class="gradient-surface-br rounded-md p-4 border border-muted space-y-4">
      <div class="flex items-center gap-3">
        <div class="w-1.5 h-1.5 bg-accent-secondary-stats rounded-full"></div>
        <span class="font-medium text-primary text-sm">Settings</span>
      </div>

      <!-- Settings Items -->
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <span class="text-secondary text-sm">Units</span>
          <div class="flex bg-main rounded-md border border-subtle">
            <AppButton
              :variant="isMetric ? 'primary' : 'ghost'"
              :intent="isMetric ? 'default' : 'neutral'"
              size="sm"
              class="!px-3 !py-1 text-xs rounded-l rounded-r-none"
              @click="handleUnitsChange(Units.METRIC)"
            >
              KG
            </AppButton>
            <AppButton
              :variant="!isMetric ? 'primary' : 'ghost'"
              :intent="!isMetric ? 'default' : 'neutral'"
              size="sm"
              class="!px-3 !py-1 text-xs rounded-l-none rounded-r"
              @click="handleUnitsChange(Units.IMPERIAL)"
            >
              LBS
            </AppButton>
          </div>
        </div>

        <div class="space-y-2">
          <span class="text-secondary text-sm">Theme</span>
          <div class="grid grid-cols-2 gap-2">
            <button
              v-for="t in availableThemes"
              :key="t.value"
              type="button"
              :class="[
                'flex flex-col gap-2 p-3 rounded-md border text-left transition-all',
                settingsStore.theme === t.value
                  ? 'border-accent bg-accent-muted'
                  : 'border-subtle bg-main hover:border-default',
              ]"
              @click="settingsStore.setTheme(t.value)"
            >
              <div class="flex items-center justify-between w-full">
                <span class="text-xs font-medium text-primary leading-tight">{{ t.label }}</span>
                <svg
                  v-if="settingsStore.theme === t.value"
                  class="w-3.5 h-3.5 text-accent flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2.5"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <div class="flex gap-1">
                <span
                  v-for="swatch in t.swatches"
                  :key="swatch"
                  class="w-3.5 h-3.5 rounded-full border border-black/10"
                  :style="{ backgroundColor: swatch }"
                />
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Sync Section -->
    <div class="gradient-surface-br rounded-md p-4 border border-muted">
      <div class="flex items-center gap-3 mb-3">
        <div class="w-1.5 h-1.5 bg-warning rounded-full"></div>
        <span class="font-medium text-primary text-sm">Cloud Sync</span>
      </div>

      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <span class="text-secondary text-sm">Status</span>
          <AppPill variant="gray" size="xs">Local Only</AppPill>
        </div>

        <AppButton variant="primary" intent="default" class="w-full" disabled>
          Create Account & Sync
        </AppButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { computed } from 'vue'
import AppInput from '@/components/ui/base/AppInput.vue'
import AppButton from '@/components/ui/base/AppButton.vue'
import AppPill from '@/components/ui/base/AppPill.vue'
import { getAppVersion } from '@/utils/genericHelper'
import { useSettingsStore } from '@/stores/settingsStore'
import { Theme, Units } from '@/types'

// ======================
// COMPOSABLES & SERVICES
// ======================
const settingsStore = useSettingsStore()

// ======================
// REACTIVE STATE
// ======================
const availableThemes: { value: Theme; label: string; swatches: string[] }[] = [
  {
    value: Theme.DARK_MIDNIGHT,
    label: 'Dark Midnight',
    swatches: ['#3b82f6', '#a855f7', '#1e2433'],
  },
  {
    value: Theme.DARK_EMBER,
    label: 'Dark Ember',
    swatches: ['#f97316', '#ef4444', '#1c0b07'],
  },
  {
    value: Theme.DARK_FOREST,
    label: 'Dark Forest',
    swatches: ['#14b8a6', '#22c55e', '#071210'],
  },
  {
    value: Theme.DARK_SYNTHWAVE,
    label: 'Dark Synthwave',
    swatches: ['#ec4899', '#8b5cf6', '#0c0812'],
  },
  {
    value: Theme.DARK_OBSIDIAN,
    label: 'Dark Obsidian',
    swatches: ['#fbbf24', '#fb923c', '#08080f'],
  },
  {
    value: Theme.LIGHT_SOLAR,
    label: 'Light Solar',
    swatches: ['#f59e0b', '#f97316', '#f5f0e8'],
  },
  {
    value: Theme.LIGHT_ARCTIC,
    label: 'Light Arctic',
    swatches: ['#0891b2', '#3b82f6', '#f0f7fb'],
  },
]

// ======================
// COMPUTED
// ======================
const isMetric = computed(() => settingsStore.units === Units.METRIC)

// ======================
// METHODS
// ======================
const handleUnitsChange = (units: Units) => {
  settingsStore.setUnits(units)
}
</script>
