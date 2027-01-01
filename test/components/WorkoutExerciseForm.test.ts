import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, expect, it, vi } from 'vitest'
import { createI18n } from 'vue-i18n'
import { createMemoryHistory, createRouter, RouterView } from 'vue-router'
import ExerciseCard from '@/components/domain/exercise/ExerciseCard.vue'
import { db } from '@/db/dexie'
import en from '@/locales/en.json'
import appRouter from '@/router'
import { ExerciseService } from '@/services/ExerciseService'
import { TrainingPlanService } from '@/services/TrainingPlanService'
import { useDaySelectionStore } from '@/stores/daySelectionStore'
import { usePageHeaderStore } from '@/stores/pageHeaderStore'
import ManageExerciseFormView from '@/views/ManageExerciseFormView.vue'

enableAutoUnmount(afterEach)
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

async function openWorkout() {
  vi.stubGlobal('scrollTo', vi.fn())
  await db.trainingPlans.add({ id: 1, name: 'Full Body', order: 1 })
  await db.exerciseDays.bulkAdd([
    { id: 2, trainingPlanId: 1, name: 'Monday', order: 1 },
    { id: 3, trainingPlanId: 1, name: 'Friday', order: 2 },
  ])
  await db.exerciseTemplates.add({ uid: 'press', name: 'Press', isCustom: true })
  await db.exercises.bulkAdd([
    { id: 4, exerciseDayId: 3, exerciseTemplateUid: 'press', order: 1 },
    { id: 5, exerciseDayId: 3, exerciseTemplateUid: 'press', order: 2 },
  ])
  const loadPlan = vi.spyOn(TrainingPlanService.prototype, 'getCascade')
  const loadExercise = vi.spyOn(ExerciseService.prototype, 'get')
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', children: appRouter.options.routes[0].children! }],
  })
  await router.push('/training-plan/1')
  const i18n = createI18n({ legacy: false, locale: 'en', messages: { en } })
  const wrapper = mount(RouterView, {
    attachTo: document.body,
    global: {
      plugins: [router, i18n],
      stubs: { 'router-view': false, DaysNavigation: true, ColorPickerModal: true },
    },
  })
  const days = useDaySelectionStore()
  await vi.waitFor(() => expect(days.getActiveDayId(1)).toBe(2))
  days.setActiveDayId(1, 3)
  const cards = () => wrapper.findAllComponents(ExerciseCard)
  await vi.waitFor(() => expect(cards()).toHaveLength(2))
  const edit = async (): Promise<void> => {
    cards()[0].vm.$emit('edit')
    await vi.waitFor(() => expect(router.currentRoute.value.name).toBe('WorkoutExerciseEdit'))
    await vi.waitFor(() =>
      expect(wrapper.get('[aria-label="Rename exercise Press"]').text()).toBe('Press'),
    )
  }
  const returned = async (): Promise<void> => {
    await vi.waitFor(() =>
      expect(wrapper.findComponent(ManageExerciseFormView).exists()).toBe(false),
    )
    expect(usePageHeaderStore().title).toBe('Full Body')
    expect(days.getActiveDayId(1)).toBe(3)
    expect(loadPlan).toHaveBeenCalledOnce()
  }
  return { wrapper, router, cards, edit, returned, loadExercise, days }
}

it('returns from a cancelled edit without reading the workout or exercise again', async () => {
  const { wrapper, router, cards, edit, returned, loadExercise } = await openWorkout()
  const original = cards()[0].element
  await edit()
  expect(usePageHeaderStore().title).toBeNull()
  await wrapper.get('[aria-label="Add exercise note"]').trigger('click')
  await wrapper.get('[aria-label="Exercise note"]').setValue('Discard me')
  router.back()
  await returned()
  expect(cards()[0].element).toBe(original)
  expect(cards()[0].text()).not.toContain('Discard me')
  expect(loadExercise.mock.calls).toEqual([[4]])
})

it('adds a new exercise to the selected day with its stored set IDs', async () => {
  const { wrapper, cards, returned, loadExercise } = await openWorkout()
  await wrapper
    .findAll('button')
    .find((button) => button.text() === 'Add Exercise')!
    .trigger('click')
  await vi.waitFor(() => expect(wrapper.get('[role="dialog"] h3').text()).toBe('Press'))
  await wrapper.get('[role="dialog"] h3').trigger('click')
  await vi.waitFor(() => expect(wrapper.find('[role="dialog"]').exists()).toBe(false))
  await wrapper.get('footer button').trigger('click')
  await returned()
  await vi.waitFor(() => expect(cards()).toHaveLength(3))
  const added = cards()[2].props('exercise')
  expect(added.exerciseDayId).toBe(3)
  expect(added.progressTracks?.[0].id).toBeGreaterThan(0)
  expect(loadExercise.mock.calls).toEqual([[added.id]])
})

it('refreshes only the saved exercise and updates shared names without replacing sibling cards', async () => {
  const { wrapper, cards, edit, returned, loadExercise } = await openWorkout()
  const sibling = cards()[1].element
  await edit()
  await wrapper.get('[aria-label="Rename exercise Press"]').trigger('click')
  await wrapper.get('[aria-label="Exercise name"]').setValue('Incline')
  await wrapper.get('[aria-label="Add exercise note"]').trigger('click')
  await wrapper.get('[aria-label="Exercise note"]').setValue('Slow reps')
  await wrapper.get('footer button').trigger('click')
  await returned()
  await vi.waitFor(() => expect(cards()[0].text()).toContain('Slow reps'))
  expect(cards()[1].element).toBe(sibling)
  expect(cards()[1].text()).toContain('Incline')
  expect(cards()[1].text()).not.toContain('Slow reps')
  expect(loadExercise.mock.calls).toEqual([[4], [4]])
})

it('moves the saved exercise between loaded days without losing the current day', async () => {
  const { wrapper, cards, edit, returned, days } = await openWorkout()
  await edit()
  await wrapper.get('button[aria-expanded]').trigger('click')
  await wrapper.findAll('select')[1].findAll('option')[1].setSelected()
  await wrapper.get('footer button').trigger('click')
  await returned()
  await vi.waitFor(() => expect(cards()).toHaveLength(1))
  expect(cards()[0].props('exercise').id).toBe(5)
  days.setActiveDayId(1, 2)
  await vi.waitFor(() => expect(cards()[0].props('exercise').id).toBe(4))
})
