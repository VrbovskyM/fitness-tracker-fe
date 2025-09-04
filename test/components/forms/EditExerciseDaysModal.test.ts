import { describe, it, expect, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia } from 'pinia'
import ManageExerciseDaysForm from '../../../src/components/domain/exercise-day/ManageExerciseDaysForm.vue'
import { db } from '../../../src/db/dexie'
import { waitForAsync } from '../../utils/test-utils'
import { useModalStore } from '../../../src/stores/modalStore'
import type { ExerciseDay } from '../../../src/models/ExerciseDayModel'

// Helper to clear DB before each test
beforeEach(async () => {
  await db.exerciseDays.clear()
  await db.trainingPlans.clear()
})

describe('ManageExerciseDaysForm', () => {
  const createTestExerciseDays = async (trainingPlanId: string): Promise<ExerciseDay[]> => {
    const day1Id = await db.exerciseDays.add({
      name: 'Push Day',
      order: 1,
      trainingPlanId: Number(trainingPlanId),
      exercises: [],
    })

    const day2Id = await db.exerciseDays.add({
      name: 'Pull Day',
      order: 2,
      trainingPlanId: Number(trainingPlanId),
      exercises: [],
    })

    const day3Id = await db.exerciseDays.add({
      name: 'Leg Day',
      order: 3,
      trainingPlanId: Number(trainingPlanId),
      exercises: [],
    })

    return [
      {
        id: Number(day1Id),
        name: 'Push Day',
        order: 1,
        trainingPlanId: Number(trainingPlanId),
        exercises: [],
      },
      {
        id: Number(day2Id),
        name: 'Pull Day',
        order: 2,
        trainingPlanId: Number(trainingPlanId),
        exercises: [],
      },
      {
        id: Number(day3Id),
        name: 'Leg Day',
        order: 3,
        trainingPlanId: Number(trainingPlanId),
        exercises: [],
      },
    ]
  }

  it('edits exercise day names and saves changes to database', async () => {
    // Create Pinia instance
    const pinia = createPinia()

    // Create test training plan and exercise days
    const testPlanId = await db.trainingPlans.add({
      name: 'Test Plan',
      note: 'Test note',
      order: 1,
    })

    const exerciseDays = await createTestExerciseDays(testPlanId)

    // Mount the modal
    const modalWrapper = mount(ManageExerciseDaysForm, {
      props: {
        exerciseDays,
        trainingPlanName: 'Test Plan',
      },
      global: {
        plugins: [pinia],
        stubs: {
          draggable: false,
          DragHandle: true,
          TrashIcon: true,
        },
      },
    })

    // Open the modal
    const modalStore = useModalStore()
    modalStore.open('edit-exercise-days')
    await waitForAsync()

    // Find the input fields and change names
    const inputs = modalWrapper.findAll('input[class*="bg-gray-700"]')
    expect(inputs.length).toBe(3)

    // Change the first day name
    await inputs[0].setValue('Upper Body')

    // Change the second day name
    await inputs[1].setValue('Lower Body')

    // Click Save Changes button
    const saveBtn = modalWrapper
      .findAll('button')
      .find((btn) => btn.text().includes('Save Changes'))

    expect(saveBtn?.exists()).toBe(true)
    await saveBtn!.trigger('click')
    await flushPromises()
    await waitForAsync()

    // Check database for updated names
    const updatedDays = await db.exerciseDays.toArray()
    updatedDays.sort((a, b) => a.order - b.order)
    expect(updatedDays.length).toBe(3)
    expect(updatedDays[0].name).toBe('Upper Body')
    expect(updatedDays[1].name).toBe('Lower Body')
    expect(updatedDays[2].name).toBe('Leg Day')

    // Check that modal was closed
    expect(modalStore.modals['edit-exercise-days']).toBe(false)
  })

  it('removes exercise day from UI and triggers save operation', async () => {
    // Create Pinia instance
    const pinia = createPinia()

    // Create test training plan and exercise days
    const testPlanId = await db.trainingPlans.add({
      name: 'Test Plan',
      note: 'Test note',
      order: 1,
    })

    const exerciseDays = await createTestExerciseDays(testPlanId)

    // Mount the modal
    const modalWrapper = mount(ManageExerciseDaysForm, {
      props: {
        exerciseDays,
        trainingPlanName: 'Test Plan',
      },
      global: {
        plugins: [pinia],
        stubs: {
          draggable: false,
          DragHandle: true,
          TrashIcon: true,
        },
      },
    })

    // Open the modal
    const modalStore = useModalStore()
    modalStore.open('edit-exercise-days')
    await waitForAsync()

    // Initially should have 3 input fields
    let inputs = modalWrapper.findAll('input[class*="bg-gray-700"]')
    expect(inputs.length).toBe(3)

    // Find and click the first delete button (Push Day)
    const deleteButtons = modalWrapper.findAll('button[class*="text-red-400"]')
    expect(deleteButtons.length).toBe(3)

    await deleteButtons[0].trigger('click')
    await waitForAsync()

    // Check that one day was removed from the UI
    inputs = modalWrapper.findAll('input[class*="bg-gray-700"]')
    expect(inputs.length).toBe(2)

    // Check that the component's internal state is correct
    const component = modalWrapper.vm as any
    expect(component.localDays.length).toBe(2)
    expect(component.localDays[0].name).toBe('Pull Day')
    expect(component.localDays[1].name).toBe('Leg Day')

    // Verify database still has original data (not saved yet)
    const dbDays = await db.exerciseDays.toArray()
    expect(dbDays.length).toBe(3)

    // Click Save Changes button
    const saveBtn = modalWrapper
      .findAll('button')
      .find((btn) => btn.text().includes('Save Changes'))

    expect(saveBtn?.exists()).toBe(true)
    await saveBtn!.trigger('click')
    await flushPromises()
    await waitForAsync()
  })

  it('shows empty state when no exercise days exist', async () => {
    // Create Pinia instance
    const pinia = createPinia()

    // Mount the modal with no exercise days
    const modalWrapper = mount(ManageExerciseDaysForm, {
      props: {
        exerciseDays: [],
        trainingPlanName: 'Test Plan',
      },
      global: {
        plugins: [pinia],
        stubs: {
          draggable: false,
          DragHandle: true,
          TrashIcon: true,
        },
      },
    })

    // Open the modal
    const modalStore = useModalStore()
    modalStore.open('edit-exercise-days')
    await waitForAsync()

    // Check for empty state message
    expect(modalWrapper.text()).toContain('No exercise days found')
    expect(modalWrapper.text()).toContain('📅')
  })
})
