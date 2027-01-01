import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useSettingsStore } from '@/stores/settingsStore'
import { Theme } from '@/types'

const { getCurrentUser, updateTheme } = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  updateTheme: vi.fn(),
}))

vi.mock('@/services/UserService', () => ({
  UserService: class {
    getCurrentUser = getCurrentUser
    updateTheme = updateTheme
  },
}))

describe('browser theme color', () => {
  const meta = document.createElement('meta')
  const style = document.createElement('style')

  beforeEach(() => {
    meta.name = 'theme-color'
    meta.content = '#101828'
    style.textContent = `
      [data-theme="dark-midnight"] { --surface-main: #101828 }
      [data-theme="dark-lavender"] { --surface-main: #1b1922 }
      [data-theme="light-lavender"] { --surface-main: #f2f1f8 }
    `
    document.head.append(meta, style)
  })

  afterEach(() => {
    meta.remove()
    style.remove()
    document.documentElement.removeAttribute('data-theme')
    vi.unstubAllGlobals()
  })

  it('updates the same tag from the selected surface on load and on changes', async () => {
    getCurrentUser.mockResolvedValue({ id: 1, theme: Theme.DARK_LAVENDER })
    const store = useSettingsStore()
    await store.loadSettings()
    expect(meta.content).toBe('#1b1922')

    await store.setTheme(Theme.LIGHT_LAVENDER)
    expect(meta.content).toBe('#f2f1f8')
    expect(document.querySelectorAll('meta[name="theme-color"]')).toHaveLength(1)
    expect(meta.isConnected).toBe(true)
  })

  it.each([true, false])('uses the system fallback when light mode is %s', async (light) => {
    getCurrentUser.mockResolvedValue({ id: 1 })
    vi.stubGlobal('matchMedia', () => ({ matches: light }))
    await useSettingsStore().loadSettings()
    const expectedTheme = light ? Theme.LIGHT_LAVENDER : Theme.DARK_MIDNIGHT
    expect(updateTheme).toHaveBeenLastCalledWith(1, expectedTheme)
    expect(document.documentElement.dataset.theme).toBe(expectedTheme)
    expect(meta.content).toBe(light ? '#f2f1f8' : '#101828')
  })

  it('preserves the static hint when the surface cannot be resolved', async () => {
    style.remove()
    await useSettingsStore().setTheme(Theme.LIGHT_LAVENDER)
    expect(meta.content).toBe('#101828')
  })
})
