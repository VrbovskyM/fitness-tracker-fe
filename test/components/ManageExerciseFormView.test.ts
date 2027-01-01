import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { createI18n } from 'vue-i18n'
import { createMemoryHistory, createRouter, RouterView } from 'vue-router'
import { db } from '@/db/dexie'
import en from '@/locales/en.json'
import { ExerciseService } from '@/services/ExerciseService'
import { useModalStore } from '@/stores/modalStore'
import ManageExerciseFormView from '@/views/ManageExerciseFormView.vue'

enableAutoUnmount(afterEach)
afterEach(() => vi.restoreAllMocks())

const template = {
  id: 1,
  uid: 'press',
  name: 'Bench Press',
  isCustom: false,
  targetMuscles: ['chest'],
  equipments: ['barbell'],
}

async function openForm(id?: number, query = 'trainingPlanId=1&exerciseDayId=2') {
  await db.trainingPlans.add({ id: 1, name: 'Full Body', order: 1 })
  await db.exerciseDays.add({ id: 2, trainingPlanId: 1, name: 'Wednesday', order: 1 })
  await db.exerciseTemplates.add(template)
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div>Home</div>' } },
      { path: '/workout', component: { template: '<div>Workout</div>' } },
      { path: '/exercise', component: ManageExerciseFormView, props: { id } },
    ],
  })
  await router.push('/workout')
  await router.push(`/exercise?${query}`)
  const i18n = createI18n({ legacy: false, locale: 'en', messages: { en } })
  const wrapper = mount(RouterView, {
    attachTo: document.body,
    global: { plugins: [router, i18n], stubs: { RouterView: false } },
  })
  await vi.waitFor(() => expect(wrapper.text()).toContain(id ? 'Update' : template.name))
  const button = (text: string) => wrapper.findAll('button').find((b) => b.text() === text)!
  const selectExercise = async (): Promise<void> => {
    const visibleTitle = () =>
      wrapper.findAll('[role="dialog"] h3').find((title) => title.isVisible())
    await vi.waitFor(() => expect(visibleTitle()?.text()).toBe(template.name))
    await visibleTitle()!.trigger('click')
    await vi.waitFor(() => expect(wrapper.find('[role="dialog"]').exists()).toBe(false))
  }
  return { wrapper, button, router, selectExercise }
}

it.each(['Back', 'Escape'])('returns to the workout on initial picker %s', async (action) => {
  vi.spyOn(window.history, 'length', 'get').mockReturnValue(2)
  const { wrapper, router } = await openForm()
  if (action === 'Back') await wrapper.get('[aria-label="Back"]').trigger('click')
  else document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
  await vi.waitFor(() => expect(router.currentRoute.value.path).toBe('/workout'))
  expect(await db.exercises.count()).toBe(0)
})

it('closes the initial picker before the global back guard checks for open modals', async () => {
  const { router } = await openForm()
  router.beforeEach(() => !useModalStore().hasOpenModals())
  router.back()
  await vi.waitFor(() => expect(router.currentRoute.value.path).toBe('/workout'))
})

it('opens the picker automatically on create and saves with the prefilled day and default set', async () => {
  const add = vi.spyOn(ExerciseService.prototype, 'add').mockResolvedValue(1)
  const { wrapper, button, selectExercise } = await openForm()
  const picker = wrapper.get('[role="dialog"]')
  expect(button('Choose an exercise')).toBeUndefined()
  expect(button('Add set')).toBeUndefined()
  for (const label of [
    'Templates',
    'Workouts',
    'Body parts',
    'Target Muscles',
    'Secondary Muscles',
    'Equipments',
  ]) {
    expect(picker.text()).toContain(label)
  }
  await selectExercise()
  expect(wrapper.text()).not.toContain('chest')
  expect(wrapper.text()).not.toContain('barbell')
  expect(button('Swap')).toBeDefined()
  expect(wrapper.get('footer button').text()).toBe('Save exercise')
  expect(wrapper.find('select').exists()).toBe(false)
  expect(wrapper.findAll('input[inputmode="decimal"]')).toHaveLength(1)
  expect(wrapper.find('[aria-label="Exercise name"]').exists()).toBe(false)
  await button('Save exercise').trigger('click')
  await vi.waitFor(() => expect(add).toHaveBeenCalledOnce())
  expect(add.mock.calls[0][0]).toMatchObject({
    exerciseTemplateUid: template.uid,
    exerciseDayId: 2,
    progressTracks: [{ progressData: [{ weight: 0, reps: 0 }] }],
  })
})

it.each(['from=library', 'trainingPlanId=1&exerciseDayId=99'])(
  'opens assignment with no plan selected for %s',
  async (query) => {
    const { wrapper, selectExercise } = await openForm(undefined, query)
    await selectExercise()
    expect(wrapper.text()).toContain('Choose a plan and day')
    expect(wrapper.get<HTMLSelectElement>('select').element.selectedIndex).toBe(0)
  },
)

it('uses the saved exercise day even when the route points to another plan', async () => {
  await db.trainingPlans.add({ id: 3, name: 'Upper Body', order: 2 })
  await db.exerciseDays.add({ id: 4, trainingPlanId: 3, name: 'Friday', order: 1 })
  await db.exercises.add({ id: 1, exerciseDayId: 4, exerciseTemplateUid: template.uid, order: 1 })
  const { wrapper } = await openForm(1)
  expect(wrapper.text()).toContain('Upper Body · Friday')
  expect(wrapper.find('select').exists()).toBe(false)
})

it('shows copy mode for a workout and hides it after switching to a template', async () => {
  await db.exercises.add({ id: 1, exerciseTemplateUid: template.uid, order: 1 })
  const { wrapper, button, selectExercise } = await openForm()
  await button('Workouts').trigger('click')
  await selectExercise()
  expect(wrapper.text()).toContain('Copy Mode')

  await button('Swap').trigger('click')
  await button('Templates').trigger('click')
  await selectExercise()
  expect(wrapper.text()).not.toContain('Copy Mode')
})

it('returns to Add note on blur only when the note is empty', async () => {
  const { wrapper, button, selectExercise } = await openForm()
  await selectExercise()
  const field = '[aria-label="Exercise note"]'
  await button('Add note').trigger('click')
  expect(document.activeElement).toBe(wrapper.get(field).element)
  await wrapper.get(field).trigger('blur')
  await vi.waitFor(() => expect(wrapper.find(field).exists()).toBe(false))

  await button('Add note').trigger('click')
  await wrapper.get(field).setValue('Pause at the bottom')
  await wrapper.get(field).trigger('blur')
  await vi.waitFor(() => expect(wrapper.find(field).exists()).toBe(false))
  await button('Pause at the bottom').trigger('click')
  expect(document.activeElement).toBe(wrapper.get(field).element)
  expect(wrapper.get<HTMLTextAreaElement>(field).element.value).toBe('Pause at the bottom')
  await wrapper.get(field).setValue('')
  await wrapper.get(field).trigger('blur')
  expect(button('Add note')).toBeDefined()
})

it('keeps the assigned day when collapsing and reopening the plan panel', async () => {
  const { wrapper, selectExercise } = await openForm()
  await selectExercise()
  const toggle = wrapper.get('button[aria-expanded]')
  await toggle.trigger('click')
  expect(toggle.attributes('aria-expanded')).toBe('true')
  expect(wrapper.text()).toContain('Assign to Plan')
  await toggle.trigger('click')
  expect(toggle.attributes('aria-expanded')).toBe('false')
  await vi.waitFor(() => expect(wrapper.find('select').exists()).toBe(false))
  await toggle.trigger('click')
  expect(wrapper.findAll('option:checked').map((option) => option.text())).toEqual([
    'Full Body',
    'Wednesday',
  ])
})

it('can remove the last set and add a fresh first set', async () => {
  const { wrapper, button, selectExercise } = await openForm()
  await selectExercise()
  await wrapper.get('[aria-label="Set name"]').setValue('Warm-up')
  await wrapper.get('[aria-label="Remove set"]').trigger('click')
  expect(wrapper.text()).toContain('No sets added yet')
  expect(wrapper.find('[aria-label="Set name"]').exists()).toBe(false)

  await button('Add set').trigger('click')
  expect(wrapper.text()).not.toContain('No sets added yet')
  expect(wrapper.get<HTMLTextAreaElement>('[aria-label="Set name"]').element.value).toBe('Set 1')
})

it('preserves the note, assignment and editable sets when backing out of the picker', async () => {
  const { wrapper, button, selectExercise } = await openForm()
  await selectExercise()
  await wrapper.get('button[aria-expanded="false"]').trigger('click')
  await wrapper.get('[role="switch"]').trigger('click')
  await vi.waitFor(() => expect(wrapper.find('select').exists()).toBe(false))
  await button('Add note').trigger('click')
  const note = wrapper.get<HTMLTextAreaElement>('[aria-label="Exercise note"]')
  expect(document.activeElement).toBe(note.element)
  await note.setValue('Pause at the bottom')
  await button('Add set').trigger('click')
  await wrapper.get('input[inputmode="decimal"]').setValue('25')
  await button('Swap').trigger('click')
  expect(wrapper.get('[role="dialog"]').text()).toContain('Choose an exercise')
  await wrapper.get('[aria-label="Back"]').trigger('click')
  expect(wrapper.text()).toContain('Unassigned')
  expect(note.element.value).toBe('Pause at the bottom')
  const weights = wrapper.findAll<HTMLInputElement>('input[inputmode="decimal"]')
  expect(weights.map((input) => input.element.value)).toEqual(['25', '0'])
  expect(wrapper.get('section').element.lastElementChild).toBe(button('Add set').element)
})

it('returns to the updated name on Enter and focuses it again on click', async () => {
  const { wrapper, button, selectExercise } = await openForm()
  await selectExercise()
  await button(template.name).trigger('click')
  const name = wrapper.get('[aria-label="Exercise name"]')
  await name.setValue('Close grip')
  await name.trigger('keydown.enter')
  await vi.waitFor(() => expect(wrapper.find('[aria-label="Exercise name"]').exists()).toBe(false))
  await button('Close grip').trigger('click')
  expect(document.activeElement).toBe(wrapper.get('[aria-label="Exercise name"]').element)
})

it('edits the title in place and saves a renamed built-in as a new custom template', async () => {
  const { wrapper, button, selectExercise } = await openForm()
  await selectExercise()
  await wrapper.get('[aria-label="Rename exercise Bench Press"]').trigger('click')
  const name = wrapper.get<HTMLInputElement>('[aria-label="Exercise name"]')
  expect(document.activeElement).toBe(name.element)
  expect(name.element.value).toBe(template.name)
  await vi.waitFor(() => expect(wrapper.text()).not.toContain(template.name))
  await name.setValue('Incline press')
  await name.trigger('blur')
  expect(wrapper.text()).toContain('Incline press')
  await vi.waitFor(() => expect(wrapper.find('[aria-label="Exercise name"]').exists()).toBe(false))
  await button('Save exercise').trigger('click')
  await vi.waitFor(async () => expect(await db.exercises.count()).toBe(1))
  const [exercise] = await db.exercises.toArray()
  expect(exercise.exerciseTemplateUid).not.toBe(template.uid)
  expect(await db.exerciseTemplates.get(template.id)).toEqual(template)
  expect(await db.exerciseTemplates.get({ uid: exercise.exerciseTemplateUid })).toMatchObject({
    name: 'Incline press',
    isCustom: true,
  })
})

it('reserves space for the iPhone home indicator and follows the keyboard', async () => {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('iPhone')
  const viewport = Object.assign(new EventTarget(), { height: window.innerHeight, offsetTop: 0 })
  vi.stubGlobal('visualViewport', viewport)
  try {
    const { wrapper, selectExercise } = await openForm()
    await selectExercise()
    const footer = wrapper.get('footer').element
    const actions = wrapper.get<HTMLElement>('footer > div').element
    expect(footer.style.bottom).toBe('0px')
    expect(actions.style.paddingBottom).toContain('2.25rem')
    expect(actions.style.paddingBottom).toContain('safe-area-inset-bottom')

    viewport.height -= 300
    viewport.dispatchEvent(new Event('resize'))
    await nextTick()
    expect(footer.style.bottom).toBe('300px')
    expect(actions.style.paddingBottom).toBe('0.625rem')

    viewport.offsetTop = 90
    viewport.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(footer.style.bottom).toBe('210px')

    viewport.height = window.innerHeight
    viewport.offsetTop = 0
    viewport.dispatchEvent(new Event('resize'))
    await nextTick()
    expect(footer.style.bottom).toBe('0px')
    expect(actions.style.paddingBottom).toContain('2.25rem')
  } finally {
    vi.unstubAllGlobals()
  }
})

it('expands a saved exercise note and preserves it when cancelling a swap', async () => {
  const savedNote = 'Pause at the top.\nKeep breathing and lower slowly.'
  await db.exercises.add({
    id: 1,
    exerciseDayId: 2,
    exerciseTemplateUid: template.uid,
    order: 1,
    note: savedNote,
  })
  const { wrapper } = await openForm(1)
  expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
  const preview = wrapper.get('[aria-label="Edit exercise note"]')
  expect(preview.text()).toBe(savedNote)
  const height = vi.spyOn(HTMLTextAreaElement.prototype, 'scrollHeight', 'get').mockReturnValue(68)
  await preview.trigger('click')
  const note = wrapper.get<HTMLTextAreaElement>('textarea[aria-label="Exercise note"]')
  expect(note.element.value).toBe(savedNote)
  expect(document.activeElement).toBe(note.element)
  const container = note.element.parentElement!
  expect(container.style.height).toBe('68px')
  height.mockReturnValue(88)
  await note.setValue(savedNote + '\nRepeat.')
  expect(container.style.height).toBe('88px')
  await note.trigger('blur')
  expect(container.style.height).toBe('')
  expect(wrapper.get('footer button').text()).toBe('Update')
  await wrapper.get('[aria-label="Replace exercise"]').trigger('click')
  expect(wrapper.get('[role="dialog"]').text()).toContain('Choose an exercise')
  await wrapper.get('[aria-label="Back"]').trigger('click')
  expect(wrapper.get('[aria-label="Edit exercise note"]').text()).toBe(savedNote + '\nRepeat.')
})
