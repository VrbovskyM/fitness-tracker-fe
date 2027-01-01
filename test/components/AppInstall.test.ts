import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'

import AppInstall from '@/components/domain/announcements/AppInstall.vue'
import { useAppInstallStore } from '@/stores/appInstallStore'
import ProfileView from '@/views/ProfileView.vue'

enableAutoUnmount(afterEach)

const androidPhone = 'Android Chrome/145 Mobile Safari/537.36'

function displayMode(mode: string): void {
  vi.stubGlobal('matchMedia', (query: string) =>
    Object.assign(new EventTarget(), { matches: query === `(display-mode: ${mode})` }),
  )
}

beforeEach(() => {
  displayMode('browser')
  vi.stubGlobal('isSecureContext', true)
  vi.stubGlobal('navigator', { userAgent: androidPhone })
})

afterEach(() => {
  useAppInstallStore().$dispose()
  vi.unstubAllGlobals()
  localStorage.clear()
})

it('remembers banner dismissal while keeping Install App in Settings', async () => {
  const banner = mount(AppInstall, { props: { banner: true } })
  expect(banner.get('h2').text()).toBe('Install Track Gainz')
  expect(banner.get('button[aria-expanded]').text()).toBe('Install App')
  expect(banner.find('p').exists()).toBe(false)
  await banner.get('[aria-label="Dismiss install banner"]').trigger('click')
  expect(banner.text()).toBe('')
  useAppInstallStore().$dispose()
  expect(mount(AppInstall, { props: { banner: true } }).text()).toBe('')
  const profile = mount(ProfileView, { global: { stubs: { ImportDataModal: true } } })
  expect(profile.get('button').text()).toBe('Install App')
})

it('captures an early prompt and only opens it on a tap, then hides both offers', async () => {
  useAppInstallStore()
  const prompt = vi.fn()
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
    prompt,
    userChoice: Promise.resolve({ outcome: 'accepted' }),
  })
  window.dispatchEvent(event)
  expect(event.defaultPrevented).toBe(true)
  expect(prompt).not.toHaveBeenCalled()
  const settings = mount(AppInstall)
  const banner = mount(AppInstall, { props: { banner: true } })
  await settings.get('button').trigger('click')
  await flushPromises()
  expect(prompt).toHaveBeenCalledOnce()
  expect(settings.text()).toBe('')
  expect(banner.text()).toBe('')
})

it('keeps Settings available after a native dismissal and consumes the prompt only once', async () => {
  const banner = mount(AppInstall, { props: { banner: true } })
  const prompt = vi.fn()
  window.dispatchEvent(
    Object.assign(new Event('beforeinstallprompt'), {
      prompt,
      userChoice: Promise.resolve({ outcome: 'dismissed' }),
    }),
  )
  await banner.get('button[aria-expanded]').trigger('click')
  await flushPromises()
  expect(banner.text()).toBe('')
  const settings = mount(AppInstall)
  await settings.get('button').trigger('click')
  await flushPromises()
  expect(settings.text()).toContain('Already installed')
  expect(prompt).toHaveBeenCalledOnce()
})

it('uses the browser install API when available', async () => {
  const install = vi.fn().mockResolvedValue({})
  vi.stubGlobal('navigator', { userAgent: androidPhone, install })
  const settings = mount(AppInstall)
  await settings.get('button').trigger('click')
  await flushPromises()
  expect(install).toHaveBeenCalledOnce()
  expect(settings.text()).toBe('')
})

it.each([
  ['Android 15; Mobile; rv:145.0 Firefox/145', 'Add app to Home screen'],
  [androidPhone, 'Install and create shortcut → Install'],
  ['Android Chrome/145 Mobile Safari/537.36 EdgA/145', 'Add to phone'],
  ['Android SamsungBrowser/28 Chrome/145 Mobile Safari/537.36', 'Add page to → Home screen'],
  ['iPhone Version/26 Mobile Safari/604.1', 'Share on the toolbar or in the page menu'],
  ['iPhone CriOS/145 Mobile Safari/604.1', 'Share → Add to Home Screen'],
  ['iPhone FxiOS/145 Mobile Safari/605.1', 'Share → Add to Home Screen'],
])('shows the installation steps for %s', async (userAgent, step) => {
  vi.stubGlobal('navigator', { userAgent })
  const settings = mount(AppInstall)
  await settings.get('button').trigger('click')
  await flushPromises()
  const steps = settings.get('[role="status"]').text()
  expect(steps).toContain(step)
  expect(steps).not.toMatch(/Safari|Firefox|Chrome|Edge|Samsung/)
})

it.each([
  'Windows Chrome/145 Safari/537.36',
  'Macintosh Version/26 Safari/605.1.15',
  'iPad Version/26 Mobile Safari/604.1',
  'Android Chrome/145 Safari/537.36',
  'Android 15; Tablet; rv:145.0 Firefox/145',
])('leaves installation to the browser on %s', (userAgent) => {
  const getInstalledRelatedApps = vi.fn()
  vi.stubGlobal('navigator', { userAgent, getInstalledRelatedApps, maxTouchPoints: 5 })
  const banner = mount(AppInstall, { props: { banner: true } })
  const settings = mount(AppInstall)
  const event = new Event('beforeinstallprompt', { cancelable: true })
  window.dispatchEvent(event)
  expect(event.defaultPrevented).toBe(false)
  expect(getInstalledRelatedApps).not.toHaveBeenCalled()
  expect(banner.text()).toBe('')
  expect(settings.text()).toBe('')
})

it('lets the user confirm a manual installation', async () => {
  const settings = mount(AppInstall)
  await settings.get('button').trigger('click')
  await flushPromises()
  await settings.get('p + button').trigger('click')
  expect(settings.text()).toBe('')
  expect(mount(AppInstall, { props: { banner: true } }).text()).toBe('')
})

it.each(['standalone', 'fullscreen', 'minimal-ui', 'window-controls-overlay'])(
  'never shows installation controls in %s mode',
  (mode) => {
    displayMode(mode)
    expect(mount(AppInstall).text()).toBe('')
    expect(mount(AppInstall, { props: { banner: true } }).text()).toBe('')
  },
)

it('also respects the iOS standalone flag', () => {
  vi.stubGlobal('navigator', { userAgent: 'iPhone', standalone: true })
  expect(mount(AppInstall).text()).toBe('')
})

it('hides the offer during and after a positive installed app check', async () => {
  const getInstalledRelatedApps = vi.fn().mockResolvedValue([{ platform: 'webapp' }])
  vi.stubGlobal('navigator', { userAgent: androidPhone, getInstalledRelatedApps })
  const settings = mount(AppInstall)
  expect(settings.text()).toBe('')
  await flushPromises()
  expect(getInstalledRelatedApps).toHaveBeenCalledOnce()
  expect(settings.text()).toBe('')
})

it('remembers installation from the browser menu across visits', async () => {
  const settings = mount(AppInstall)
  window.dispatchEvent(new Event('appinstalled'))
  await nextTick()
  expect(settings.text()).toBe('')
  useAppInstallStore().$dispose()
  expect(mount(AppInstall).text()).toBe('')
})
