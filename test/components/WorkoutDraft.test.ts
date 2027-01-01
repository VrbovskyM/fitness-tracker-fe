import type { VueWrapper } from '@vue/test-utils'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { afterEach, expect, it, vi } from 'vitest'
import { nextTick, reactive } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import ExerciseCard from '@/components/domain/exercise/ExerciseCard.vue'
import ProgressTrack from '@/components/domain/progressTrack/ProgressTrack.vue'
import { useDataImport } from '@/composables/useDataImport'
import { DataImportService } from '@/services/DataImportService'
import { db } from '@/db/dexie'
import { Exercise } from '@/models/ExerciseModel'
import { ProgressData } from '@/models/ProgressTrackModel'
import { ProgressTrackService } from '@/services/ProgressTrackService'
import { ServiceContainer } from '@/services/ServiceContainer'
import { useWorkoutDraftStore } from '@/stores/workoutDraftStore'

const saved = { weight: 80, reps: 8, note: 'saved' }
const changed = { weight: '82.5', reps: '', note: 'draft' }
const track = {
  id: 1,
  name: 'Set',
  order: 1,
  progressData: [Object.assign(new ProgressData(), saved)],
}

function mountExerciseCard(exercise: Exercise): VueWrapper {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', component: ExerciseCard }],
  })
  return mount(ExerciseCard, {
    props: { exercise, exerciseVisibility: true },
    global: {
      plugins: [router],
      stubs: { ExerciseHeader: true, ExerciseCardActions: true, transition: true },
    },
  })
}

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.removeItem('workout-drafts')
})

it('ignores numeric formatting but keeps blank fields distinct from zero', () => {
  const store = useWorkoutDraftStore()
  store.setDraft(1, { ...saved, weight: '80.00', reps: '08' }, saved)
  expect(store.getDraft(1)).toBeUndefined()

  const zeros = { weight: 0, reps: 0, note: '' }
  store.setDraft(1, { ...zeros, weight: '', reps: '' }, zeros)
  expect(store.getDraft(1)).toMatchObject({ weight: '', reps: '' })
  store.setDraft(1, { ...zeros, weight: '0.0', reps: '0' }, zeros)
  expect(store.getDraft(1)).toBeUndefined()
})

it('restores partial inputs from storage and drops the draft when reverted', async () => {
  function openSet(): VueWrapper {
    return mount(ProgressTrack, {
      props: { track, trackVisibility: true },
      global: { plugins: [createPinia().use(piniaPluginPersistedstate)] },
    })
  }
  const first = openSet()
  expect(useWorkoutDraftStore().drafts).toEqual({})
  for (const [i, field] of first.findAll('input, textarea').entries()) {
    await field.setValue(Object.values(changed)[i])
  }
  first.unmount()
  const second = openSet()
  const fields = second.findAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea')
  expect(fields.map((field) => field.element.value)).toEqual(Object.values(changed))
  expect(second.get('[aria-label="Save set"]').attributes('disabled')).toBeDefined()
  expect(second.find('[aria-label="Save set"] circle[stroke-dasharray]').exists()).toBe(true)
  expect(second.find('.bg-warning').exists()).toBe(false)
  for (const [i, field] of fields.entries()) {
    await field.setValue(String(Object.values(saved)[i]))
  }
  expect(useWorkoutDraftStore().drafts).toEqual({})
  second.unmount()
})

it('keeps only user edits over the latest corrected history values', async () => {
  const store = useWorkoutDraftStore()
  const workout = mount(ProgressTrack, { props: { track, trackVisibility: true } })
  const [weight, reps, note] = workout.findAll<HTMLInputElement | HTMLTextAreaElement>(
    'input, textarea',
  )
  await note.setValue('draft')
  expect(store.getDraft(1)).toEqual({ note: 'draft', updatedAt: expect.any(Number) })
  await workout.setProps({
    track: {
      ...track,
      progressData: [Object.assign(new ProgressData(), saved, { weight: 85, reps: 10 })],
    },
  })
  expect([weight, reps, note].map((field) => field.element.value)).toEqual(['85', '10', 'draft'])
  await weight.setValue('87.5')
  await weight.setValue('85.0')
  expect(store.getDraft(1)).toEqual({ note: 'draft', updatedAt: expect.any(Number) })
  await note.setValue(saved.note)
  expect(store.getDraft(1)).toBeUndefined()
  workout.unmount()
})

it('keeps unsaved input when history changes and isolates the exercise editor', async () => {
  const store = useWorkoutDraftStore()
  store.setDraft(1, changed, saved)
  const workout = mount(ProgressTrack, { props: { track } })
  await workout.setProps({
    track: {
      ...track,
      progressData: [Object.assign(new ProgressData(), saved, { note: 'corrected' })],
    },
  })
  expect(workout.get<HTMLTextAreaElement>('textarea').element.value).toBe('draft')
  const editor = mount(ProgressTrack, { props: { track, editSet: true } })
  expect(editor.get<HTMLInputElement>('input[inputmode="decimal"]').element.value).toBe('80')
  await editor.get('[placeholder="Set name"]').setValue('Warm-up')
  await editor.get('[placeholder="Add note..."]').setValue('editor')
  expect(editor.emitted('track-changed')?.at(-1)?.[0]).toMatchObject({
    setName: 'Warm-up',
    progressData: { ...saved, note: 'editor' },
  })
  expect(store.getDraft(1)).toMatchObject(changed)
  workout.unmount()
  editor.unmount()
})

it.each([true, false])(
  'restores exercise visibility (%s) after reordering',
  async (exerciseVisibility) => {
    const card = mountExerciseCard(
      Object.assign(new Exercise(), { id: 2, progressTracks: [track] }),
    )
    await card.setProps({ exerciseVisibility })
    const sets = card.get<HTMLElement>('.flow-root').element
    expect(sets.style.display).toBe(exerciseVisibility ? '' : 'none')
    await card.setProps({ isReorderMode: true })
    expect(sets.style.display).toBe('none')
    expect(card.get('.drag-handle').classes()).toContain('glowing-dots')
    expect(card.getComponent({ name: 'ExerciseHeader' }).classes()).toContain('opacity-35')
    await card.setProps({ isReorderMode: false })
    expect(sets.style.display).toBe(exerciseVisibility ? '' : 'none')
    expect(card.find('.drag-handle').exists()).toBe(false)
    expect(card.getComponent({ name: 'ExerciseHeader' }).classes()).not.toContain('opacity-35')
    card.unmount()
  },
)

it('keeps a failed save and displays the first successful result after clearing the draft', async () => {
  const store = useWorkoutDraftStore()
  const exercise = reactive(
    Object.assign(new Exercise(), {
      id: 2,
      order: 1,
      exerciseTemplateUid: 'uid-1',
      progressTracks: [{ id: 1, order: 1, name: 'Set' }],
    }),
  )
  const card = mountExerciseCard(exercise)
  const save = vi
    .spyOn(ProgressTrackService.prototype, 'addData')
    .mockRejectedValueOnce(new Error('save failed'))
    .mockResolvedValueOnce(7)
  const field = 'input[inputmode="decimal"]'
  await card.get(field).setValue('82.5')
  const button = card.get('[aria-label="Save set"]')
  await button.trigger('click')
  await vi.waitFor(() => expect(button.attributes('disabled')).toBeUndefined())
  expect(store.getDraft(1)?.weight).toBe('82.5')
  await button.trigger('click')
  await flushPromises()
  expect(save).toHaveBeenCalledTimes(2)
  expect(store.getDraft(1)).toBeUndefined()
  expect(card.get<HTMLInputElement>(field).element.value).toBe('82.5')
  expect(card.emitted('toggle-exercise')).toEqual([[false]])
  card.unmount()
})

it('waits for the last draft before collapsing an exercise with all sets saved today', async () => {
  const exercise = reactive(
    Object.assign(new Exercise(), {
      id: 2,
      order: 1,
      exerciseTemplateUid: 'uid-1',
      progressTracks: [
        {
          ...track,
          progressData: [Object.assign(new ProgressData(), saved, { createdAt: new Date() })],
        },
        { id: 2, order: 2, name: 'Set 2' },
      ],
    }),
  )
  const card = mountExerciseCard(exercise)
  vi.spyOn(ProgressTrackService.prototype, 'addData')
    .mockResolvedValueOnce(7)
    .mockResolvedValueOnce(8)
  await card.get('textarea').setValue('Unsaved note')
  const [first, second] = card.findAll('[aria-label="Save set"]')
  await second.trigger('click')
  await flushPromises()
  expect(card.emitted('toggle-exercise')).toBeUndefined()
  await first.trigger('click')
  await flushPromises()
  expect(card.emitted('toggle-exercise')).toEqual([[false]])
  card.unmount()
})

it('expires only drafts inactive for at least 24 hours', () => {
  const store = useWorkoutDraftStore()
  const now = Date.now()
  const clock = vi.spyOn(Date, 'now').mockReturnValue(now)
  store.setDraft(1, changed, saved)
  store.setDraft(2, changed, saved)
  clock.mockReturnValue(now + 1000)
  store.setDraft(2, { ...changed, reps: 10 }, saved)
  clock.mockReturnValue(now + 86400000)
  store.clearExpiredDrafts()
  expect(Object.keys(store.drafts)).toEqual(['2'])
})

it('clears drafts only after a successful backup restore', async () => {
  const store = useWorkoutDraftStore()
  store.setDraft(1, changed, saved)
  const { selectedFile, importData } = useDataImport()
  const restore = vi
    .spyOn(DataImportService.prototype, 'import')
    .mockRejectedValueOnce(new Error('rollback'))
    .mockResolvedValueOnce()
  const data = {
    users: [],
    trainingPlans: [],
    exerciseDays: [],
    exercises: [],
    progressTracks: [],
    progressData: [],
    exerciseTemplates: [],
  }
  selectedFile.value = new File([JSON.stringify({ version: 1, data })], 'backup.json')
  await importData()
  expect(store.getDraft(1)).toMatchObject(changed)
  vi.useFakeTimers({ toFake: ['setTimeout'] })
  try {
    await importData()
    expect(restore).toHaveBeenCalledTimes(2)
    expect(store.drafts).toEqual({})
  } finally {
    vi.useRealTimers()
  }
})

it('clears only committed track deletions', async () => {
  const store = useWorkoutDraftStore()
  ServiceContainer.getProgressTrackRepository().onTrackDeleted(store.clearDraft)
  await db.progressTracks.add({ id: 1, order: 1, name: 'Set' })
  store.setDraft(1, changed, saved)
  await expect(
    db.transaction('rw', db.progressTracks, async () => {
      await db.progressTracks.delete(1)
      throw new Error('rollback')
    }),
  ).rejects.toThrow('rollback')
  expect(store.getDraft(1)).toMatchObject(changed)
  await db.progressTracks.delete(1)
  await nextTick()
  expect(store.getDraft(1)).toBeUndefined()
})
