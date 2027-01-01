import { useEventListener, useLocalStorage, useMediaQuery } from '@vueuse/core'
import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'

interface IInstallNavigator extends Navigator {
  standalone?: boolean
  getInstalledRelatedApps?(): Promise<{ platform: string }[]>
  install?(): Promise<unknown>
}

interface IInstallPrompt extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export const useAppInstallStore = defineStore('appInstall', () => {
  const browser = navigator as IInstallNavigator
  const isPhone = /iPhone|Android.*Mobile/i.test(browser.userAgent)
  const browserMode = useMediaQuery('(display-mode: browser)')
  const installed = useLocalStorage('app-installed', false, { writeDefaults: false })
  const dismissed = useLocalStorage('install-banner-dismissed', false, { writeDefaults: false })
  const pendingPrompt = shallowRef<IInstallPrompt>()
  const checking = ref(false)
  const available = computed(
    () =>
      isPhone && window.isSecureContext && browserMode.value && !checking.value && !installed.value,
  )

  if (isPhone) {
    if (browser.standalone || window.matchMedia?.('(display-mode: standalone)').matches) {
      installed.value = true
    } else if (available.value && browser.getInstalledRelatedApps) {
      checking.value = true
      void browser
        .getInstalledRelatedApps()
        .then((apps) => {
          if (apps.some((app) => app.platform === 'webapp')) markInstalled()
        })
        .catch(() => undefined)
        .finally(() => {
          checking.value = false
        })
    }

    useEventListener(window, 'beforeinstallprompt', (event: Event) => {
      if (!browserMode.value || browser.standalone) return
      event.preventDefault()
      installed.value = false
      pendingPrompt.value = event as IInstallPrompt
    })

    useEventListener(window, 'appinstalled', markInstalled)
  }

  function markInstalled(): void {
    installed.value = true
    pendingPrompt.value = undefined
  }

  async function install(): Promise<'accepted' | 'dismissed' | 'manual'> {
    const prompt = pendingPrompt.value
    if (prompt) {
      pendingPrompt.value = undefined
      await prompt.prompt()
      const { outcome } = await prompt.userChoice
      if (outcome === 'accepted') markInstalled()
      return outcome
    }

    if (!browser.install) return 'manual'
    try {
      await browser.install()
      markInstalled()
      return 'accepted'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'dismissed'
      throw error
    }
  }

  return { available, dismissed, install, markInstalled }
})
