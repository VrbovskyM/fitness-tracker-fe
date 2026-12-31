<template>
  <div class="flex justify-end items-center mb-2">
    <span class="text-xs text-subtle">v{{ getAppVersion() }}</span>
  </div>
  <div class="p-4 space-y-6">
    <!-- Coming Soon Notice -->
    <div class="gradient-primary rounded-md p-4 border border-accent-subtle">
      <div class="flex items-center gap-3">
        <div class="flex-shrink-0">
          <InfoIcon class-name="w-6 h-6 text-accent" />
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
            <UserIcon class-name="text-muted" />
          </div>
          <!-- Upload indicator -->
          <div
            class="absolute -bottom-1 -right-1 w-6 h-6 bg-accent rounded-full flex items-center justify-center border-2 border-main"
          >
            <PlusIcon class-name="w-3 h-3 text-on-accent" />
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
            <div class="flex flex-col gap-2">
              <button
                v-for="t in darkThemes"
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
                  <CheckIcon
                    v-if="settingsStore.theme === t.value"
                    class-name="w-3.5 h-3.5 text-accent flex-shrink-0"
                  />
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
            <div class="flex flex-col gap-2">
              <button
                v-for="t in lightThemes"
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
                  <CheckIcon
                    v-if="settingsStore.theme === t.value"
                    class-name="w-3.5 h-3.5 text-accent flex-shrink-0"
                  />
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
    </div>

    <!-- What's New Section -->
    <div class="gradient-surface-br rounded-md p-4 border border-muted space-y-3">
      <div class="flex items-center gap-3">
        <div class="w-1.5 h-1.5 bg-accent rounded-full"></div>
        <span class="font-medium text-primary text-sm">What's New</span>
      </div>

      <div class="space-y-2">
        <div
          v-for="announcement in visibleAnnouncements"
          :key="announcement.id"
          class="rounded-md border border-subtle overflow-hidden"
        >
          <button
            type="button"
            class="w-full flex items-center justify-between gap-3 px-3 py-2.5 bg-main hover:bg-hover transition-colors text-left"
            @click="toggleExpanded(announcement.id)"
            >
            <div class="flex items-center gap-2 min-w-0">
              <span
              
                v-if="!isAcknowledged(announcement.id)"
                class="flex-shrink-0 inline-flex items-center px-1.5 py-0.5 rounded text-xs font-semibold bg-accent text-on-accent"
                >New</span
              >
              <span class="text-sm font-medium text-primary truncate">{{
                announcement.title
              }}</span>
            </div>
            <div class="flex items-center gap-2 flex-shrink-0">
              <span class="text-xs text-muted">v{{ announcement.version }}</span>
              <ChevronDownIcon
                class="w-4 h-4 text-muted transition-transform duration-200"
                :class="{ 'rotate-180': expandedId === announcement.id }"
              />
            </div>
          </button>

          <div
            v-if="expandedId === announcement.id"
            class="px-3 py-3 border-t border-subtle bg-elevated"
          >
            <div
              class="announcement-content text-sm text-secondary"
              v-html="announcement.content"
            />
          </div>
        </div>
      </div>
      <button
                v-if="allAnnouncements.length > ANNOUNCEMENTS_PREVIEW_COUNT"
                type="button"
                class="w-full text-xs text-accent hover:text-primary transition-colors py-1"
                @click="showAllAnnouncements = !showAllAnnouncements"
              >
                {{
                  showAllAnnouncements
                    ? 'Show less'
                    : `Show ${allAnnouncements.length - ANNOUNCEMENTS_PREVIEW_COUNT} more`
                }}
              </button>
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

    <!-- Data Management Section -->
    <div class="gradient-surface-br rounded-md p-4 border border-muted">
      <div class="flex items-center gap-3 mb-3">
        <div class="w-1.5 h-1.5 bg-accent-secondary rounded-full"></div>
        <span class="font-medium text-primary text-sm">Data Management</span>
      </div>

      <div class="space-y-3">
        <p class="text-muted text-xs leading-relaxed">
          Export all your training plans, exercises, and progress history as a JSON file. Use this
          to back up your data or migrate to a different browser.
        </p>

        <div class="flex gap-2">
          <AppButton
            variant="primary"
            intent="neutral"
            class="flex-1"
            :disabled="isExporting"
            @click="exportData"
          >
            {{ isExporting ? 'Exporting...' : 'Export Data' }}
          </AppButton>

          <AppButton
            variant="secondary"
            intent="danger"
            class="flex-1"
            @click="modalStore.open('import-data')"
          >
            Import Data
          </AppButton>
        </div>
      </div>
    </div>

    <RouterLink
      :to="{ name: 'AppDiagnostics' }"
      class="inline-block py-3 text-sm text-muted underline underline-offset-4 hover:text-primary"
    >
      App diagnostics
    </RouterLink>
    <ImportDataModal />
  </div>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { computed, onMounted, ref } from 'vue'
import AppInput from '@/components/ui/base/AppInput.vue'
import AppButton from '@/components/ui/base/AppButton.vue'
import AppPill from '@/components/ui/base/AppPill.vue'
import ImportDataModal from '@/components/domain/profile/ImportDataModal.vue'
import { getAppVersion } from '@/utils/genericHelper'
import { useSettingsStore } from '@/stores/settingsStore'
import { useModalStore } from '@/stores/modalStore'
import { Theme, Units } from '@/types'

// ======================
// COMPOSABLES & SERVICES
// ======================
const settingsStore = useSettingsStore()
const modalStore = useModalStore()
const { allAnnouncements, loadAcknowledgedMap, isAcknowledged } = useAnnouncements()
const { exportData, isExporting } = useDataExport()

// ======================
// REACTIVE STATE
// ======================
const darkThemes: { value: Theme; label: string; swatches: string[] }[] = [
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
    value: Theme.DARK_PLUM,
    label: 'Dark Plum',
    swatches: ['#c026d3', '#8b5cf6', '#1a0f1e'],
  },
  {
    value: Theme.DARK_SAKURA_NIGHT,
    label: 'Dark Sakura Night',
    swatches: ['#f9a8d4', '#c4b5fd', '#12101e'],
  },
  {
    value: Theme.DARK_CANDY,
    label: 'Dark Candy',
    swatches: ['#f472b6', '#fb7185', '#1e1820'],
  },
  {
    value: Theme.DARK_LAVENDER,
    label: 'Dark Lavender',
    swatches: ['#a78bfa', '#f472b6', '#1e1a2e'],
  },
]

const lightThemes: { value: Theme; label: string; swatches: string[] }[] = [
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
  {
    value: Theme.LIGHT_BLOSSOM,
    label: 'Light Blossom',
    swatches: ['#ec4899', '#a855f7', '#fdf2f8'],
  },
  {
    value: Theme.LIGHT_LAVENDER,
    label: 'Light Lavender',
    swatches: ['#8b5cf6', '#f472b6', '#f8f5ff'],
  },
]

const expandedId = ref<string | null>(null)
const showAllAnnouncements = ref(false)
const ANNOUNCEMENTS_PREVIEW_COUNT = 3

// ======================
// COMPUTED
// ======================
const isMetric = computed(() => settingsStore.units === Units.METRIC)

const visibleAnnouncements = computed(() =>
  showAllAnnouncements.value
    ? allAnnouncements.value
    : allAnnouncements.value.slice(0, ANNOUNCEMENTS_PREVIEW_COUNT),
)

// ======================
// METHODS
// ======================
const handleUnitsChange = (units: Units) => {
  settingsStore.setUnits(units)
}

const toggleExpanded = (id: string) => {
  expandedId.value = expandedId.value === id ? null : id
}

// ======================
// LIFECYCLE HOOKS
// ======================
onMounted(async () => {
  await loadAcknowledgedMap()
})
</script>

<style scoped>
:deep(.announcement-content h1),
:deep(.announcement-content h2),
:deep(.announcement-content h3) {
  font-weight: 600;
  margin-bottom: 0.35rem;
}

:deep(.announcement-content p) {
  margin-bottom: 0.5rem;
  line-height: 1.55;
}

:deep(.announcement-content ul) {
  list-style: disc;
  padding-left: 1.25rem;
  margin-bottom: 0.5rem;
}

:deep(.announcement-content li) {
  margin-bottom: 0.2rem;
}
</style>
