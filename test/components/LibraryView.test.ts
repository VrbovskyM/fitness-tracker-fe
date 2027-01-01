import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, expect, it, vi } from 'vitest'
import { createI18n } from 'vue-i18n'
import { createMemoryHistory, createRouter } from 'vue-router'
import { db } from '@/db/dexie'
import en from '@/locales/en.json'
import LibraryView from '@/views/LibraryView.vue'

enableAutoUnmount(afterEach)

it.each([
  ['templates', '/exercise-template/1'],
  ['workouts', '/exercise/2/edit?from=library'],
])('opens the details page from the standalone %s tab', async (tab, destination) => {
  await db.exerciseTemplates.add({ id: 1, uid: 'press', name: 'Bench Press', isCustom: false })
  await db.exercises.add({ id: 2, exerciseTemplateUid: 'press', order: 1 })

  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/library', component: LibraryView },
      { path: '/exercise-template/:id', component: {} },
      { path: '/exercise/:id/edit', name: 'ExerciseEdit', component: {} },
    ],
  })
  await router.push({ path: '/library', query: { tab } })
  const i18n = createI18n({ legacy: false, locale: 'en', messages: { en } })
  const wrapper = mount(LibraryView, { global: { plugins: [router, i18n] } })

  const title = () => wrapper.findAll('h3').find((heading) => heading.isVisible())
  await vi.waitFor(() => expect(title()?.text()).toBe('Bench Press'))
  await title()!.trigger('click')

  await vi.waitFor(() => expect(router.currentRoute.value.fullPath).toBe(destination))
  expect(wrapper.emitted('exercise-selected')).toBeUndefined()
})
