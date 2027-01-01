<template>
  <Transition name="expand">
    <div v-if="installStore.available && (!banner || !installStore.dismissed)">
      <div class="min-h-0">
        <div :class="banner && 'mb-4 rounded-lg border border-accent-subtle bg-accent-muted p-3'">
          <div v-if="banner" class="mb-3 flex items-center gap-3">
            <img src="/manifest-icon-192.maskable.png" alt="" class="size-11 rounded-xl" />
            <h2 class="grow text-sm font-semibold text-primary">Install Track Gainz</h2>
            <AppButton
              variant="ghost"
              intent="neutral"
              :icon="CloseIcon"
              icon-only
              class="-mr-2 size-11 shrink-0"
              aria-label="Dismiss install banner"
              @click="installStore.dismissed = true"
            />
          </div>
          <AppButton
            :variant="banner ? 'primary' : 'secondary'"
            :class="banner ? 'w-full' : 'w-full min-h-11'"
            :aria-expanded="instructions"
            @click="handleInstall"
          >
            {{ instructions ? 'Hide instructions' : 'Install App' }}
          </AppButton>
          <Transition name="expand">
            <div v-if="instructions">
              <div class="min-h-0">
                <p class="mt-2 px-2 text-sm text-secondary" role="status">{{ steps }}</p>
                <AppButton variant="ghost" class="mt-1 w-full" @click="installStore.markInstalled">
                  Already installed
                </AppButton>
              </div>
            </div>
          </Transition>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
// ======================
// IMPORTS
// ======================
import { CloseIcon } from '@/components/icons'
import AppButton from '@/components/ui/base/AppButton.vue'
import { useAppInstallStore } from '@/stores/appInstallStore'
import { isIOS } from '@/utils/genericHelper'
import { handleAsync } from '@/utils/handleAsync'

// ======================
// PROPS
// ======================
withDefaults(defineProps<{ banner?: boolean }>(), { banner: false })

// ======================
// COMPOSABLES & SERVICES
// ======================
const installStore = useAppInstallStore()

// ======================
// REACTIVE STATE
// ======================
const instructions = ref(false)

// ======================
// COMPUTED
// ======================
const steps = computed((): string => {
  const { userAgent } = navigator
  if (isIOS()) {
    const finish = 'Turn on Open as Web App if shown, then tap Add.'
    if (/Version\/.*Safari\//.test(userAgent)) {
      return `Tap Share on the toolbar or in the page menu. Choose Add to Home Screen. ${finish}`
    }
    return `Tap Share → Add to Home Screen. ${finish}`
  }

  if (/Firefox/.test(userAgent)) {
    return 'Tap ⋮, then More if needed. Choose “Add app to Home screen” or “Install”, then confirm.'
  }
  if (/SamsungBrowser/.test(userAgent)) {
    return 'Open the menu and tap Add page to → Home screen. Confirm when prompted.'
  }
  if (/EdgA\//.test(userAgent)) {
    return 'Open the menu, tap “Install app” or “Add to phone”, then confirm.'
  }
  if (/Chrome\//.test(userAgent)) {
    return 'Tap ⋮ → Install and create shortcut → Install. Some versions show “Add to Home screen” or “Install app” instead.'
  }
  return 'Open the browser menu and look for Install app or Add to Home screen.'
})

// ======================
// METHODS
// ======================
async function handleInstall(): Promise<void> {
  if (instructions.value) {
    instructions.value = false
    return
  }
  const result = await handleAsync(installStore.install)
  instructions.value = !result || result === 'manual'
  if (result === 'dismissed') installStore.dismissed = true
}
</script>
