import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, expect, it, vi } from 'vitest'
import { createI18n } from 'vue-i18n'
import { createRouter, createWebHistory, RouterView } from 'vue-router'
import Exercises from '@/components/domain/library/Exercises.vue'
import { db } from '@/db/dexie'
import en from '@/locales/en.json'
import appRouter from '@/router'
import { ExerciseService } from '@/services/ExerciseService'
import LibraryView from '@/views/LibraryView.vue'

enableAutoUnmount(afterEach)
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

async function openLibrary(tab = 'workouts', count = 1) {
  vi.stubGlobal('scrollTo', vi.fn())
  await db.exerciseTemplates.add({ id: 1, uid: 'press', name: 'Bench Press', isCustom: true })
  await db.exercises.bulkAdd(
    Array.from({ length: count }, (_, i) => ({
      id: i + 2,
      exerciseTemplateUid: 'press',
      order: i + 1,
    })),
  )
  const load = vi.spyOn(ExerciseService.prototype, 'getPaginated')
  const router = createRouter({
    history: createWebHistory(),
    routes: [{ path: '/', children: appRouter.options.routes[0].children! }],
    scrollBehavior: appRouter.options.scrollBehavior,
  })
  await router.push({ path: '/library', query: { tab } })
  const i18n = createI18n({ legacy: false, locale: 'en', messages: { en } })
  const wrapper = mount(RouterView, {
    attachTo: document.body,
    global: {
      plugins: [router, i18n],
      stubs: { 'router-view': false, ExerciseTemplateView: true },
    },
  })
  const title = () => wrapper.findAll('h3').find((heading) => heading.isVisible())
  await vi.waitFor(() => expect(title()?.text()).toBe('Bench Press'))
  const button = (text: string) =>
    wrapper.findAll('button').find((b) => b.text() === text && b.isVisible())!
  return { wrapper, router, title, button, load }
}

it.each([
  ['templates', '/exercise-template/1'],
  ['workouts', '/exercise/2/edit?from=library'],
])('opens the details page from the standalone %s tab', async (tab, destination) => {
  const { wrapper, router, title } = await openLibrary(tab)
  const library = wrapper.getComponent(LibraryView)
  await title()!.trigger('click')

  await vi.waitFor(() => expect(router.currentRoute.value.fullPath).toBe(destination))
  expect(library.emitted('exercise-selected')).toBeUndefined()
})

it('restores the filtered page and scroll on Back without reloading the library', async () => {
  const { wrapper, router, title, button, load } = await openLibrary('workouts', 21)
  await button('Standalone').trigger('click')
  const search = wrapper.get<HTMLInputElement>('input[type="search"]')
  await search.setValue('bench')
  await vi.waitFor(() =>
    expect(load).toHaveBeenLastCalledWith(
      expect.objectContaining({ typeFilter: 'unassigned', searchQuery: 'bench' }),
      expect.anything(),
    ),
  )
  await button('2').trigger('click')
  const list = wrapper.getComponent(Exercises)
  await vi.waitFor(() => expect(list.findAll('h3')).toHaveLength(1))
  const row = title()!.element
  load.mockClear()
  vi.stubGlobal('scrollY', 420)
  await title()!.trigger('click')
  await vi.waitFor(() => expect(wrapper.get('footer button').text()).toBe('Update'))
  expect(router.currentRoute.value.meta.showBack).toBe(true)
  vi.stubGlobal('scrollY', 0)
  await wrapper.get('[aria-label="Swap exercise"]').trigger('click')
  await vi.waitFor(() => expect(wrapper.get('[role="dialog"] h3').text()).toBe('Bench Press'))
  await wrapper.get('[role="dialog"] [aria-label="Back"]').trigger('click')
  router.back()
  await vi.waitFor(() => expect(title()?.element).toBe(row))
  expect(window.scrollTo).toHaveBeenCalledWith({ left: 0, top: 420 })
  expect(search.element.value).toBe('bench')
  expect(list.props('typeFilter')).toBe('unassigned')
  expect(list.text()).toContain('2 / 2')
  expect(load).not.toHaveBeenCalled()
})

it('updates shared names and the edited sets without reloading the library', async () => {
  const { wrapper, title, button, load } = await openLibrary('workouts', 2)
  await title()!.trigger('click')
  await vi.waitFor(() => expect(button('Update')).toBeDefined())
  await wrapper.get('[aria-label="Rename exercise Bench Press"]').trigger('click')
  await wrapper.get('[aria-label="Exercise name"]').setValue('Incline')
  await button('Add set').trigger('click')
  await wrapper.get('[aria-label="Assign to Plan"]').trigger('click')
  await button('Update').trigger('click')
  const list = wrapper.getComponent(Exercises)
  await vi.waitFor(() => expect(list.text()).toContain('1 sets'))
  expect(list.findAll('h3').map((heading) => heading.text())).toEqual(['Incline', 'Incline'])
  expect(load).toHaveBeenCalledOnce()
})

it('keeps the original list when creating an exercise through the picker', async () => {
  const { wrapper, button, load } = await openLibrary()
  const list = wrapper.getComponent(Exercises)
  await list.get('.fixed button').trigger('click')
  await vi.waitFor(() => expect(wrapper.get('[role="dialog"] h3').text()).toBe('Bench Press'))
  await wrapper.get('[role="dialog"] h3').trigger('click')
  await vi.waitFor(() => expect(button('Save exercise')).toBeDefined())
  await wrapper.get('[aria-label="Assign to Plan"]').trigger('click')
  await button('Save exercise').trigger('click')
  await vi.waitFor(() => expect(list.findAll('h3')).toHaveLength(2))
  expect(load).toHaveBeenCalledOnce()
})

it('removes a newly assigned exercise from Standalone and fills its place from the next page', async () => {
  const { wrapper, title, button, load } = await openLibrary('workouts', 21)
  await db.trainingPlans.add({ id: 1, name: 'Upper Body', order: 1 })
  await db.exerciseDays.add({ id: 2, trainingPlanId: 1, name: 'Monday', order: 1 })
  await button('Standalone').trigger('click')
  const list = wrapper.getComponent(Exercises)
  await vi.waitFor(() => expect(list.text()).toContain('21 total'))
  await title()!.trigger('click')
  await vi.waitFor(() => expect(button('Update')).toBeDefined())
  load.mockClear()
  const form = wrapper.getComponent({ name: 'ManageExerciseFormView' })
  await form.findAll('select')[0].findAll('option')[1].setSelected()
  await form.findAll('select')[1].findAll('option')[1].setSelected()
  await button('Update').trigger('click')
  await vi.waitFor(() => expect(list.text()).not.toContain('21 total'))
  expect(list.findAll('h3')).toHaveLength(20)
  expect(list.text()).not.toContain('Upper Body')
  expect(load).not.toHaveBeenCalled()
})
