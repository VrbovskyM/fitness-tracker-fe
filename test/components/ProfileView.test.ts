import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import { useModalStore } from '@/stores/modalStore'
import ProfileView from '@/views/ProfileView.vue'

it('lets each settings card collapse and reopen independently', () => {
  const profile = mount(ProfileView, { global: { stubs: { ImportDataModal: true } } })
  const sections = profile.findAll<HTMLDetailsElement>('details')
  expect(sections.map((section) => section.get('summary').text())).toEqual([
    'Units',
    'Theme',
    "What's New",
    'Data Management',
  ])
  for (const section of sections) {
    const title = section.get<HTMLElement>('summary').element
    title.click()
    expect(sections.filter((card) => !card.element.open)).toEqual([section])
    title.click()
    expect(section.element.open).toBe(true)
  }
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
