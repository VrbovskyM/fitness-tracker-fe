<template>
  <div class="flex grow flex-col gap-6 p-4">
    <AppInstall />

    <ProfileSection title="Units">
      <div class="inline-flex bg-main rounded-md border border-subtle">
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
    </ProfileSection>

    <ProfileSection title="Theme">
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
    </ProfileSection>

    <ProfileSection title="Data Management">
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
    </ProfileSection>

    <footer class="mt-auto">
      <div class="flex items-center justify-center gap-2 text-xs text-muted">
        <router-link to="/logs" class="inline-flex items-center min-h-11 hover:text-secondary">
          Track Gainz v{{ getAppVersion() }}
          <span class="sr-only">Open application logs</span>
        </router-link>
        <template v-if="selectedRelease">
          <span aria-hidden="true">·</span>
          <button
            type="button"
            class="inline-flex items-center gap-1 min-h-11 text-accent hover:text-accent-hover underline underline-offset-4 cursor-pointer"
            aria-haspopup="dialog"
            @click="openReleaseNotes"
          >
            Release notes
            <ArrowUpRightIcon class-name="w-3.5 h-3.5" />
          </button>
        </template>
      </div>
    </footer>

    <Modal v-if="selectedRelease" modal-id="release-notes" modal-class="w-full max-w-lg mx-4">
      <div role="dialog" aria-modal="true" aria-labelledby="release-title">
        <h2 id="release-title" class="text-xl font-bold text-primary">Release notes</h2>
        <div class="flex flex-wrap gap-1 mb-4" role="group" aria-label="Release versions">
          <button
            v-for="release in announcements"
            :key="release.id"
            type="button"
            class="min-h-11 px-2 text-xs border-b-2 cursor-pointer"
            :class="
              release.id === selectedRelease.id
                ? 'border-accent text-accent font-semibold'
                : 'border-subtle text-muted hover:text-primary'
            "
            :aria-pressed="release.id === selectedRelease.id"
            @click="selectedRelease = release"
          >
            v{{ release.version }}
          </button>
        </div>
        <article aria-live="polite">
          <time class="text-xs text-muted" :datetime="selectedRelease.date">
            {{
              new Date(selectedRelease.date).toLocaleDateString(undefined, {
                dateStyle: 'medium',
                timeZone: 'UTC',
              })
            }}
          </time>
          <div
            class="announcement-content text-sm text-secondary mt-2"
            v-html="selectedRelease.content"
          />
        </article>
      </div>
    </Modal>

    <ImportDataModal />
  </div>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import AppInstall from '@/components/domain/announcements/AppInstall.vue'
import AppButton from '@/components/ui/base/AppButton.vue'
import ProfileSection from '@/components/domain/profile/ProfileSection.vue'
import ImportDataModal from '@/components/domain/profile/ImportDataModal.vue'
import announcements from '@/config/announcements'
import { getAppVersion } from '@/utils/genericHelper'
import { useSettingsStore } from '@/stores/settingsStore'
import { useModalStore } from '@/stores/modalStore'
import { Theme, Units } from '@/types'

// ======================
// COMPOSABLES & SERVICES
// ======================
const settingsStore = useSettingsStore()
const modalStore = useModalStore()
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

const selectedRelease = ref(announcements[0])

// ======================
// COMPUTED
// ======================
const isMetric = computed(() => settingsStore.units === Units.METRIC)

// ======================
// METHODS
// ======================
function openReleaseNotes(): void {
  selectedRelease.value = announcements[0]
  modalStore.open('release-notes')
}

const handleUnitsChange = (units: Units): void => {
  settingsStore.setUnits(units)
}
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
