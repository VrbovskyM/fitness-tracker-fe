import { flushPromises, mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import ProgressTrack from '@/components/domain/progressTrack/ProgressTrack.vue'
import ProgressDataHistory from '@/components/domain/progressTrack/ProgressDataHistory.vue'
import { db } from '@/db/dexie'
import { Exercise } from '@/models/ExerciseModel'
import { ProgressData } from '@/models/ProgressTrackModel'
import { ExerciseService } from '@/services/ExerciseService'
import { ProgressTrackService } from '@/services/ProgressTrackService'
import { useFlashStore } from '@/stores/flashStore'
import { useModalStore } from '@/stores/modalStore'
import ManageExerciseFormView from '@/views/ManageExerciseFormView.vue'

it('shows the last saved values separately from edits on a collapsed track', async () => {
  const saved = Object.assign(new ProgressData(), { weight: 82.5, reps: 8, createdAt: new Date() })
  const wrapper = mount(ProgressTrack, {
    props: {
      track: { id: 2, name: 'Set', order: 1, progressData: [saved] },
      trackVisibility: false,
    },
  })
  expect(wrapper.get('[title="Last saved set"]').text()).toBe('82.5 kg × 8')
  await wrapper.get('[title="Last saved set"]').trigger('click')
  expect(wrapper.emitted('toggle-track')).toHaveLength(1)
  await wrapper.setProps({ trackVisibility: true })
  expect(wrapper.find('[title="Last saved set"]').exists()).toBe(false)
  const dot = wrapper.get('.rounded-full.w-1\\.5')
  expect(dot.classes()).toContain('bg-accent-stats')
  await wrapper.get('input[inputmode="decimal"]').setValue('85')
  expect(wrapper.find('[aria-label="Save set"] circle[stroke-dasharray]').exists()).toBe(true)
  expect(dot.classes()).toContain('bg-accent-stats')
  await wrapper.setProps({ trackVisibility: false })
  expect(wrapper.get('[title="Last saved set"]').text()).toBe('82.5 kg × 8')
  wrapper.unmount()
})

it.each(['Set name', 'Set note'])('expands %s on focus and input', async (label) => {
  const name = 'Close grip bench press'
  const note = 'Pause at the top.\nLower slowly.\nRepeat.'
  const saved = Object.assign(new ProgressData(), { note })
  const wrapper = mount(ProgressTrack, {
    props: { editSet: true, track: { id: 1, name, order: 1, progressData: [saved] } },
  })
  const field = wrapper.get<HTMLTextAreaElement>(`textarea[aria-label="${label}"]`)
  const container = field.element.parentElement!
  const height = vi.spyOn(field.element, 'scrollHeight', 'get').mockReturnValue(68)
  await field.trigger('focus')
  expect(container.style.height).toBe('68px')
  expect(wrapper.emitted('track-changed')).toBeUndefined()

  height.mockReturnValue(88)
  await field.setValue(field.element.value + ' Last rep.')
  expect(container.style.height).toBe('88px')
  await field.trigger('blur')
  expect(container.style.height).toBe('')
  wrapper.unmount()
})

it('retains unsaved set values across collapse and expand', async () => {
  const wrapper = mount(ProgressTrack, {
    attachTo: document.body,
    props: { track: { id: 1, name: 'Set', order: 1 }, trackVisibility: true },
  })
  const values = ['82.5', '12', 'Hold at the top for two seconds.\nLower slowly on each rep.']
  const fields = wrapper.findAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea')
  for (const [i, field] of fields.entries()) await field.setValue(values[i])
  const note = wrapper.get<HTMLTextAreaElement>('textarea')
  note.element.focus()
  note.element.blur()
  expect(note.element.value).toBe(values[2])
  expect(wrapper.get('[aria-hidden="true"].truncate').text()).toContain(values[2])
  await wrapper.setProps({ trackVisibility: false })
  expect(wrapper.get('textarea').isVisible()).toBe(false)
  expect(wrapper.get('[title="View history"]').isVisible()).toBe(true)
  expect(wrapper.findAll('.w-0.overflow-x-clip input')).toHaveLength(2)
  await wrapper.setProps({ trackVisibility: true })
  expect(wrapper.get('textarea').isVisible()).toBe(true)
  expect(wrapper.get('[title="View history"]').isVisible()).toBe(true)
  expect(fields.map((field) => field.element.value)).toEqual(values)
  expect(wrapper.emitted('data-updated')).toBeUndefined()
  wrapper.unmount()
})

it('waits for history to load before showing an empty result', async () => {
  let finish!: () => void
  vi.spyOn(ProgressTrackService.prototype, 'getWithAllData').mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        finish = () => resolve({ id: 1, order: 1, name: 'Set', progressData: [] })
      }),
  )
  const wrapper = mount(ProgressDataHistory, { props: { trackId: 1 } })
  useModalStore().open('progress-data-history-1')
  await nextTick()
  expect(wrapper.text()).toContain('Loading progress data')
  expect(wrapper.text()).not.toContain('No progress data')
  finish()
  await flushPromises()
  expect(wrapper.text()).not.toContain('Loading progress data')
  expect(wrapper.text()).toContain('No progress data recorded yet')
  wrapper.unmount()
})

it('discards cancelled edits, saves decimals once and preserves the original time', async () => {
  const createdAt = new Date(2025, 5, 3, 18, 30, 45, 123)
  const entry = Object.assign(new ProgressData(), {
    id: 2,
    progressTrackId: 1,
    weight: 80,
    reps: 8,
    createdAt,
    updatedAt: createdAt,
  })
  vi.spyOn(ProgressTrackService.prototype, 'getWithAllData').mockResolvedValue({
    id: 1,
    order: 1,
    name: 'Set',
    progressData: [entry],
  })
  const save = vi.spyOn(ProgressTrackService.prototype, 'updateProgressData').mockResolvedValue()
  const wrapper = mount(ProgressDataHistory, { props: { trackId: 1 } })
  useModalStore().open('progress-data-history-1')
  await nextTick()
  await flushPromises()
  const edit = wrapper.get('[title="Edit"]')
  await edit.trigger('click')
  const weight = 'input[inputmode="decimal"]'
  await wrapper.get(weight).setValue('99')
  await wrapper.get('form button[type="button"]').trigger('click')
  await edit.trigger('click')
  expect(wrapper.get<HTMLInputElement>(weight).element.value).toBe('80')
  const dateInput = wrapper.get<HTMLInputElement>('input[type="datetime-local"]')
  expect(dateInput.element.value).toBe('2025-06-03T18:30')
  dateInput.element.showPicker = vi.fn()
  await dateInput.trigger('click')
  expect(dateInput.element.showPicker).toHaveBeenCalledOnce()
  await wrapper.get(weight).setValue('')
  await wrapper.get('form').trigger('submit')
  expect(save).not.toHaveBeenCalled()
  expect(useFlashStore().messages.at(-1)?.message).toContain('weight')
  await wrapper.get(weight).setValue('82.25')
  await wrapper.get('input[inputmode="numeric"]').setValue('')
  await wrapper.get('form').trigger('submit')
  expect(save).not.toHaveBeenCalled()
  expect(useFlashStore().messages.at(-1)?.message).toContain('reps')
  await wrapper.get('input[inputmode="numeric"]').setValue('10')
  const form = wrapper.get('form')
  await Promise.all([form.trigger('submit'), form.trigger('submit')])
  await flushPromises()
  expect(save).toHaveBeenCalledTimes(1)
  expect(save).toHaveBeenCalledWith(
    expect.objectContaining({ weight: 82.25, reps: 10, createdAt: createdAt.toISOString() }),
  )
  expect(wrapper.find('form').exists()).toBe(false)
  wrapper.unmount()
  vi.restoreAllMocks()
})

it('blocks blank historical set fields in exercise management but accepts zero', async () => {
  const data = Object.assign(new ProgressData(), { id: 2, weight: 80, reps: 8 })
  const exercise = Object.assign(new Exercise(), {
    id: 1,
    exerciseTemplate: { name: 'Bench press' },
    progressTracks: [{ id: 1, name: 'Warm-up', order: 1, progressData: [data] }],
  })
  vi.spyOn(ExerciseService.prototype, 'get').mockResolvedValue(exercise)
  const save = vi.spyOn(ExerciseService.prototype, 'update').mockResolvedValue(1)
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/', component: ManageExerciseFormView }],
  })
  const wrapper = mount(ManageExerciseFormView, {
    props: { id: 1 },
    global: { plugins: [router], stubs: { LibraryView: true } },
  })
  await vi.waitFor(() => expect(wrapper.find('[role="switch"]').exists()).toBe(true))
  await wrapper.get('[role="switch"]').trigger('click')
  const update = wrapper.findAll('button').find((button) => button.text() === 'Update')!
  for (const [mode, field] of [
    ['decimal', 'weight'],
    ['numeric', 'reps'],
  ]) {
    const input = wrapper.get(`input[inputmode="${mode}"]`)
    await input.setValue('')
    await update.trigger('click')
    expect(save).not.toHaveBeenCalled()
    expect(useFlashStore().messages.at(-1)).toMatchObject({
      type: 'error',
      title: 'Warm-up',
      message: expect.stringContaining(field),
    })
    await input.setValue('0')
  }
  await update.trigger('click')
  expect(save).toHaveBeenCalledTimes(1)
  expect(data).toMatchObject({ weight: 0, reps: 0 })
  wrapper.unmount()
  vi.restoreAllMocks()
})

it('clears a saved history note in IndexedDB', async () => {
  const trackId = await db.progressTracks.add({ id: 1, name: 'Set', order: 1 })
  const id = await db.progressData.add(
    Object.assign(new ProgressData(), {
      progressTrackId: trackId,
      weight: 80,
      reps: 8,
      note: 'old note',
      createdAt: new Date(),
      updatedAt: new Date(),
    }),
  )
  const wrapper = mount(ProgressDataHistory, { props: { trackId } })
  useModalStore().open(`progress-data-history-${trackId}`)
  await vi.waitFor(() => expect(wrapper.find('[title="Edit"]').exists()).toBe(true))
  await wrapper.get('[title="Edit"]').trigger('click')
  const note = wrapper.get<HTMLInputElement>('form input[type="text"]')
  expect(note.element.value).toBe('old note')
  await note.setValue('')
  await wrapper.get('form').trigger('submit')
  await vi.waitFor(() => expect(wrapper.find('form').exists()).toBe(false))
  expect((await db.progressData.get(id))?.note).toBe('')
  wrapper.unmount()
})
