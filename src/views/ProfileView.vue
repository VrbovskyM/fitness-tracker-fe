<template>
  <div class="flex justify-end items-center mb-2">
    <span class="text-xs text-gray-500">v{{ getAppVersion() }}</span>
  </div>
  <div class="p-4 space-y-6">
    <!-- Coming Soon Notice -->
    <div
      class="bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-md p-4 border border-blue-500/20"
    >
      <div class="flex items-center gap-3">
        <div class="flex-shrink-0">
          <svg class="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <div>
          <h3 class="font-medium text-white text-sm mb-1">Coming Soon!</h3>
          <p class="text-gray-400 text-xs leading-relaxed">
            Profile customization, cloud sync, detailed analytics, and more features are currently
            in development. Stay tuned for updates!
          </p>
        </div>
      </div>
    </div>
    <!-- Profile Image Section -->
    <div
      class="bg-gradient-to-br from-gray-800/60 to-gray-800/30 rounded-md p-6 border border-gray-700/30 shadow-sm hover:shadow-md transition-all duration-200 hover:border-gray-600/50"
    >
      <div class="flex items-center gap-4">
        <!-- Profile Image Placeholder -->
        <div class="relative">
          <div
            class="w-20 h-20 bg-gradient-to-br from-gray-700 to-gray-600 rounded-full flex items-center justify-center"
          >
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="text-gray-400"
            >
              <circle cx="12" cy="8.5" r="4" />
              <path d="M8 14c0-2.5 1.79-4 4-4s4 1.5 4 4v6H8v-6z" />
            </svg>
          </div>
          <!-- Upload indicator -->
          <div
            class="absolute -bottom-1 -right-1 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center border-2 border-gray-800"
          >
            <svg class="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
            <input
              type="text"
              class="w-full bg-gray-900/50 text-white text-lg font-medium px-3 py-2 rounded-md border border-gray-600/50 focus:border-blue-400 focus:outline-none transition-all"
              placeholder="Your Name"
              disabled
            />
            <label class="absolute -top-2.5 left-2 bg-gray-800 px-1 text-xs text-gray-400"
              >Name</label
            >
          </div>

          <div class="relative">
            <input
              type="email"
              class="w-full bg-gray-900/50 text-white text-sm px-3 py-2 rounded-md border border-gray-600/50 focus:border-blue-400 focus:outline-none transition-all"
              placeholder="your.email@example.com"
              disabled
            />
            <label class="absolute -top-2.5 left-2 bg-gray-800 px-1 text-xs text-gray-400"
              >Email</label
            >
          </div>
        </div>
      </div>
    </div>

    <!-- Stats Section -->
    <div class="grid grid-cols-2 gap-3">
      <div
        class="bg-gradient-to-br from-gray-800/60 to-gray-800/30 rounded-md p-4 border border-gray-700/30"
      >
        <div class="flex items-center gap-2 mb-2">
          <div class="w-2 h-2 bg-blue-400 rounded-full"></div>
          <span class="text-gray-400 text-xs">Total Sets Logged</span>
        </div>
        <div class="text-2xl font-bold text-white">--</div>
      </div>

      <div
        class="bg-gradient-to-br from-gray-800/60 to-gray-800/30 rounded-md p-4 border border-gray-700/30"
      >
        <div class="flex items-center gap-2 mb-2">
          <div class="w-2 h-2 bg-green-400 rounded-full"></div>
          <span class="text-gray-400 text-xs">Training Plans</span>
        </div>
        <div class="text-2xl font-bold text-white">--</div>
      </div>

      <div
        class="bg-gradient-to-br from-gray-800/60 to-gray-800/30 rounded-md p-4 border border-gray-700/30"
      >
        <div class="flex items-center gap-2 mb-2">
          <div class="w-2 h-2 bg-purple-400 rounded-full"></div>
          <span class="text-gray-400 text-xs">Active Days</span>
        </div>
        <div class="text-2xl font-bold text-white">--</div>
      </div>

      <div
        class="bg-gradient-to-br from-gray-800/60 to-gray-800/30 rounded-md p-4 border border-gray-700/30"
      >
        <div class="flex items-center gap-2 mb-2">
          <div class="w-2 h-2 bg-orange-400 rounded-full"></div>
          <span class="text-gray-400 text-xs">Personal Records</span>
        </div>
        <div class="text-2xl font-bold text-white">--</div>
      </div>
    </div>

    <!-- Settings Section -->
    <div
      class="bg-gradient-to-br from-gray-800/60 to-gray-800/30 rounded-md p-4 border border-gray-700/30 space-y-4"
    >
      <div class="flex items-center gap-3">
        <div class="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
        <span class="font-medium text-white text-sm">Settings</span>
      </div>

      <!-- Settings Items -->
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <span class="text-gray-300 text-sm">Units</span>
          <div class="flex bg-gray-900/50 rounded-md border border-gray-600/50">
            <button class="px-3 py-1 text-xs bg-blue-500 text-white rounded-l">KG</button>
            <button class="px-3 py-1 text-xs text-gray-400 rounded-r" disabled>LBS</button>
          </div>
        </div>

        <div class="flex items-center justify-between">
          <span class="text-gray-300 text-sm">Dark Theme</span>
          <div class="w-10 h-6 bg-blue-500 rounded-full relative">
            <div class="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
          </div>
        </div>

        <div class="flex items-center justify-between">
          <span class="text-gray-300 text-sm">Notifications</span>
          <div class="w-10 h-6 bg-gray-600 rounded-full relative">
            <div class="absolute left-1 top-1 w-4 h-4 bg-gray-300 rounded-full"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Sync Section -->
    <div
      class="bg-gradient-to-br from-gray-800/60 to-gray-800/30 rounded-md p-4 border border-gray-700/30"
    >
      <div class="flex items-center gap-3 mb-3">
        <div class="w-1.5 h-1.5 bg-yellow-400 rounded-full"></div>
        <span class="font-medium text-white text-sm">Cloud Sync</span>
      </div>

      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <span class="text-gray-300 text-sm">Status</span>
          <span class="text-xs px-2 py-1 bg-gray-600/20 text-gray-400 rounded-full"
            >Local Only</span
          >
        </div>

        <button
          class="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-md transition-all duration-200 hover:shadow-md"
          disabled
        >
          Create Account & Sync
        </button>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { getAppVersion } from '@/utils/genericHelper'
</script>
