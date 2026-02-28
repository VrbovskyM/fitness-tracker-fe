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
              variant="primary"
              intent="default"
              size="sm"
              class="!px-3 !py-1 text-xs rounded-l rounded-r-none"
            >
              KG
            </AppButton>
            <AppButton
              variant="ghost"
              intent="neutral"
              size="sm"
              class="!px-3 !py-1 text-xs rounded-l-none rounded-r"
              disabled
            >
              LBS
            </AppButton>
          </div>
        </div>

        <div class="flex items-center justify-between">
          <span class="text-secondary text-sm">Dark Theme</span>
          <AppToggle v-model="darkTheme" />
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
import { ref } from 'vue'
import AppInput from '@/components/ui/base/AppInput.vue'
import AppButton from '@/components/ui/base/AppButton.vue'
import AppToggle from '@/components/ui/base/AppToggle.vue'
import AppPill from '@/components/ui/base/AppPill.vue'
import { getAppVersion } from '@/utils/genericHelper'

// ======================
// REACTIVE STATE
// ======================
const darkTheme = ref(true)
const notifications = ref(false)
</script>
