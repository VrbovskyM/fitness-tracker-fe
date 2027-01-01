import { mount, RouterLinkStub } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { routeLocationKey } from 'vue-router'
import BottomNavigator from '@/components/ui/layout/BottomNavigator.vue'
import announcements from '@/config/announcements'
import { useModalStore } from '@/stores/modalStore'
import ProfileView from '@/views/ProfileView.vue'

it('moves logs from the bottom bar to the Settings version link', () => {
  const nav = mount(BottomNavigator, {
    global: {
      provide: { [routeLocationKey]: { path: '/profile' } },
      stubs: { 'router-link': RouterLinkStub },
    },
  })
  expect(nav.findAllComponents(RouterLinkStub).map((link) => link.props('to'))).toEqual([
    '/training-plans',
    '/library',
    '/profile',
  ])
  const profile = mount(ProfileView, {
    global: { stubs: { ImportDataModal: true, 'router-link': RouterLinkStub } },
  })
  const version = profile.get('footer').getComponent(RouterLinkStub)
  expect(version.text()).toContain('Track Gainz v')
  expect(version.props('to')).toBe('/logs')
  profile.unmount()
  nav.unmount()
})

it('lets each settings card collapse and reopen independently', async () => {
  const profile = mount(ProfileView, { global: { stubs: { ImportDataModal: true } } })
  const sections = profile.findAll('section')
  expect(sections.map((section) => section.get('button[aria-expanded]').text())).toEqual([
    'Units',
    'Theme',
    'Data Management',
  ])
  for (const section of sections) {
    const title = section.get('button[aria-expanded]')
    const content = section.get('button + div')
    expect(title.attributes('aria-expanded')).toBe('true')
    await title.trigger('click')
    expect(profile.findAll('section [aria-expanded="false"]')).toHaveLength(1)
    expect(title.attributes('aria-expanded')).toBe('false')
    expect(content.attributes()).toHaveProperty('inert')
    await title.trigger('click')
    expect(title.attributes('aria-expanded')).toBe('true')
    expect(content.attributes()).not.toHaveProperty('inert')
  }
  profile.unmount()
})

it('opens the release notes modal on the latest version and switches versions', async () => {
  const profile = mount(ProfileView, {
    global: { stubs: { ImportDataModal: true, teleport: true } },
  })
  const toggle = profile.get('footer button')
  expect(toggle.text()).toBe('Release notes')
  expect(profile.find('[data-modal-content]').exists()).toBe(false)
  await toggle.trigger('click')
  const versions = profile.findAll('[data-modal-content] button[aria-pressed]')
  expect(versions.map((button) => button.text())).toEqual(announcements.map((a) => 'v' + a.version))
  expect(profile.get('[data-modal-content] time').attributes('datetime')).toBe(
    announcements[0].date,
  )
  await versions[1].trigger('click')
  expect(versions[1].attributes('aria-pressed')).toBe('true')
  expect(profile.get('[data-modal-content] time').attributes('datetime')).toBe(
    announcements[1].date,
  )
  await profile.get('[aria-label="Close modal"]').trigger('click')
  await vi.waitFor(() => expect(profile.find('[data-modal-content]').exists()).toBe(false))
  await toggle.trigger('click')
  expect(profile.get('[data-modal-content] time').attributes('datetime')).toBe(
    announcements[0].date,
  )
  await profile.get('[aria-label="Close modal"]').trigger('click')
  profile.unmount()
})

it('keeps preferences and backup controls accessible from Profile', async () => {
  const profile = mount(ProfileView, { global: { stubs: { ImportDataModal: true } } })
  expect(profile.text()).toContain('Units')
  expect(profile.text()).toContain('Theme')
  const buttons = profile.findAll('button')
  expect(buttons.some((button) => button.text() === 'Export Data')).toBe(true)
  await buttons.find((button) => button.text() === 'Import Data')!.trigger('click')
  expect(useModalStore().isOpen('import-data')).toBe(true)
  profile.unmount()
})
