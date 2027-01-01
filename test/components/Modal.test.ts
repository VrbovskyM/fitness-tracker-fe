import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'

import Modal from '@/components/ui/interaction/Modal.vue'
import { useModalStore } from '@/stores/modalStore'

function openModal() {
  const pinia = createPinia()
  const store = useModalStore(pinia)
  store.open('plan')
  const wrapper = mount(Modal, {
    props: { modalId: 'plan' },
    global: { plugins: [pinia], stubs: { teleport: false } },
    slots: { default: '<input autofocus />' },
  })
  return { wrapper, store }
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

it('keeps header and footer controls outside the scrollable body', () => {
  const pinia = createPinia()
  useModalStore(pinia).open('picker')
  const wrapper = mount(Modal, {
    props: { modalId: 'picker' },
    global: { plugins: [pinia], stubs: { teleport: true } },
    slots: { header: '<div>Mode</div>', default: 'Colors', footer: 'Apply' },
  })
  expect(wrapper.get('.overflow-y-auto').text()).toBe('Colors')
  expect(wrapper.get('button').element.parentElement?.nextElementSibling?.textContent).toBe('Mode')
  expect(wrapper.text()).toContain('Apply')
  wrapper.unmount()
})

it('keeps the fullscreen title and back button outside the scrolling picker', async () => {
  const pinia = createPinia()
  const store = useModalStore(pinia)
  store.open('picker')
  const wrapper = mount(Modal, {
    props: { modalId: 'picker', fullscreen: true, title: 'Choose an exercise' },
    global: { plugins: [pinia] },
    slots: { default: 'Library filters' },
  })
  expect(wrapper.get('[role="dialog"]').classes()).toEqual(
    expect.arrayContaining(['w-full', 'h-full']),
  )
  expect(wrapper.get('header').text()).toBe('Choose an exercise')
  expect(wrapper.get('.overflow-y-auto').text()).toBe('Library filters')
  await wrapper.get('header button[aria-label="Back"]').trigger('click')
  expect(store.isOpen('picker')).toBe(false)
  wrapper.unmount()
})

describe('Modal keyboard positioning', () => {
  it('tracks visible height and pan without replacing the input or moving the backdrop', async () => {
    const viewport = Object.assign(new EventTarget(), { height: 800, offsetTop: 0 })
    vi.stubGlobal('visualViewport', viewport)
    const remove = vi.spyOn(viewport, 'removeEventListener')
    const { wrapper, store } = openModal()
    const content = document.querySelector<HTMLElement>('[data-modal-content]')!
    const area = content.parentElement!
    const input = content.querySelector('input')!
    await nextTick()
    expect(document.activeElement).toBe(input)
    input.value = 'Push'
    expect(area.style.height).toBe('800px')
    expect(document.body.style.overflow).toBe('hidden')

    viewport.height = 380
    viewport.dispatchEvent(new Event('resize'))
    await nextTick()
    expect(area.style.height).toBe('380px')
    viewport.offsetTop = 90
    viewport.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(area.style.top).toBe('90px')
    expect(area.parentElement!.style.top).toBe('')
    expect(document.activeElement).toBe(input)
    expect(input.value).toBe('Push')

    viewport.offsetTop = 0
    viewport.height = 800
    viewport.dispatchEvent(new Event('resize'))
    await nextTick()
    expect(area.style.height).toBe('800px')
    expect(area.style.top).toBe('0px')
    area.click()
    await nextTick()
    expect(store.isOpen('plan')).toBe(false)
    expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function))
    expect(remove).toHaveBeenCalledWith('resize', expect.any(Function))
    expect(document.body.style.overflow).toBe('')

    viewport.height = 500
    store.open('plan')
    await nextTick()
    expect(document.querySelector('[data-modal-content]')!.parentElement!.style.height).toBe(
      '500px',
    )
    expect(document.activeElement).toBe(document.querySelector('[data-modal-content] input'))
    wrapper.unmount()
    expect(remove).toHaveBeenCalledTimes(4)
    expect(document.body.style.overflow).toBe('')
  })

  it('keeps full-height centering and Escape when visualViewport is unavailable', async () => {
    vi.stubGlobal('visualViewport', undefined)
    const { wrapper, store } = openModal()
    const area = document.querySelector('[data-modal-content]')!.parentElement!
    expect(area.style.height).toBe('')
    expect(area.classList.contains('h-full')).toBe(true)
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await nextTick()
    expect(store.isOpen('plan')).toBe(false)
    wrapper.unmount()
  })
})
