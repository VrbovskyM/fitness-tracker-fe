import { defineStore } from 'pinia'
import { ref } from 'vue'
import { UserService } from '@/services/UserService'
import { Theme, Units } from '@/types'
import { handleAsync } from '@/utils/handleAsync'

export const useSettingsStore = defineStore('settings', () => {
  const userService = new UserService()

  // Reactive state
  const theme = ref<Theme>(Theme.DARK_MIDNIGHT)
  const units = ref<Units>(Units.METRIC)
  const isLoaded = ref(false)
  const userId = ref<number | null>(null)

  // Load settings from UserService
  const loadSettings = async () => {
    await handleAsync(
      async () => {
        // Get current user (always exists due to migration)
        const user = await userService.getCurrentUser()

        if (!user) {
          throw new Error('No user found - migration may have failed')
        }

        userId.value = user.id

        // Use saved settings or detect system preference for theme
        if (user.theme) {
          theme.value = user.theme
        } else {
          // Detect system preference
          const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches
          theme.value = prefersLight ? Theme.LIGHT_LAVENDER : Theme.DARK_MIDNIGHT
          // Save detected preference
          await userService.updateTheme(user.id, theme.value)
        }

        units.value = user.units || Units.METRIC

        // Apply theme immediately
        applyTheme(theme.value)
        isLoaded.value = true
      },
      {
        errorMessage: 'Failed to load settings',
        onError: () => {
          theme.value = Theme.DARK_MIDNIGHT
          units.value = Units.METRIC
          applyTheme(theme.value)
          isLoaded.value = true
        },
      },
    )
  }

  // Save theme to UserService
  const setTheme = async (newTheme: Theme) => {
    theme.value = newTheme
    applyTheme(newTheme)

    if (userId.value) {
      await handleAsync(
        async () => {
          await userService.updateTheme(userId.value!, newTheme)
        },
        {
          errorMessage: 'Failed to save theme preference',
        },
      )
    }
  }

  // Save units to UserService
  const setUnits = async (newUnits: Units) => {
    units.value = newUnits

    if (userId.value) {
      await handleAsync(
        async () => {
          await userService.updateUnits(userId.value!, newUnits)
        },
        {
          errorMessage: 'Failed to save units preference',
        },
      )
    }
  }

  // Apply theme to document
  const applyTheme = (themeName: Theme): void => {
    document.documentElement.setAttribute('data-theme', themeName)
    updateBrowserThemeColor()
  }

  function updateBrowserThemeColor(): void {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (!meta) return

    const color = getComputedStyle(document.documentElement)
      .getPropertyValue('--surface-main')
      .trim()
    if (color) meta.content = color
  }

  return {
    theme,
    units,
    isLoaded,
    loadSettings,
    setTheme,
    setUnits,
  }
})
