import { flushPromises, mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import ProgressTrack from '@/components/domain/progressTrack/ProgressTrack.vue'
import ProgressDataHistory from '@/components/domain/progressTrack/ProgressDataHistory.vue'
import { db } from '@/db/dexie'
import { ProgressData } from '@/models/ProgressTrackModel'
import { ProgressTrackService } from '@/services/ProgressTrackService'
import { useModalStore } from '@/stores/modalStore'

it('retains unsaved set values across collapse and expand', async () => {
  const wrapper = mount(ProgressTrack, {
    props: { track: { id: 1, name: 'Set', order: 1 }, trackVisibility: true },
  })
  const values = ['82.5', '12', 'unsaved note']
  for (const [i, field] of wrapper.findAll('input').entries()) await field.setValue(values[i])
  await wrapper.setProps({ trackVisibility: false })
  await wrapper.setProps({ trackVisibility: true })
  expect(wrapper.findAll('input').map((field) => field.element.value)).toEqual(values)
  expect(wrapper.emitted('data-updated')).toBeUndefined()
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
  expect(wrapper.get<HTMLInputElement>('input[type="datetime-local"]').element.value).toBe(
    '2025-06-03T18:30',
  )
  await wrapper.get(weight).setValue('82.25')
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
