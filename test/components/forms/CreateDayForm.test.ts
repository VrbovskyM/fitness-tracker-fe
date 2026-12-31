import { describe, it, expect, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import CreateDayForm from '../../../src/components/domain/exercise-day/CreateDayForm.vue'
import { db } from '../../../src/db/dexie'
import { waitForAsync } from '../../utils/test-utils'
import { useModalStore } from '../../../src/stores/modalStore'

// Create router instance for testing
const router = createRouter({
  history: createWebHistory(),
  routes: [{ path: '/training-plan/:id', component: { template: '<div>Training Plan</div>' } }],
})

// Helper to clear DB before each test
beforeEach(async () => {
  await db.exerciseDays.clear()
  await db.trainingPlans.clear()
})

describe('CreateDayForm', () => {
  it('focuses Day Name on open and reopen', async () => {
    const pinia = createPinia()
    await router.push('/training-plan/1')
    const wrapper = mount(CreateDayForm, {
      props: { exerciseDays: [] },
      global: { plugins: [pinia, router], stubs: { teleport: false } },
    })
    const store = useModalStore(pinia)
    try {
      for (let i = 0; i < 2; i++) {
        store.open('create-day')
        await nextTick()
        expect(document.activeElement?.id).toBe('dayName')
        store.close('create-day')
        await nextTick()
      }
    } finally {
      wrapper.unmount()
    }
  })

  it('creates a new exercise day with correct order and verifies it in database', async () => {
    // Create Pinia instance
    const pinia = createPinia()

    // Create a test training plan first
    const testPlan = await db.trainingPlans.add({
      name: 'Test Plan',
      note: 'Test note',
      order: 1,
    })

    // Create existing exercise days in database
    await db.exerciseDays.add({
      name: 'Day 1',
      order: 1,
      trainingPlanId: testPlan,
    })
    await db.exerciseDays.add({
      name: 'Day 2',
      order: 2,
      trainingPlanId: testPlan,
    })

    // Get existing days for component props
    const existingDays = await db.exerciseDays.where('trainingPlanId').equals(testPlan).toArray()

    // Set up router to have the training plan ID
    await router.push(`/training-plan/${testPlan}`)

    // Mount the form with existing days
    const formWrapper = mount(CreateDayForm, {
      props: {
        exerciseDays: existingDays,
      },
      global: {
        plugins: [pinia, router],
      },
    })

    // Open the modal so the form is visible
    const modalStore = useModalStore()
    modalStore.open('create-day')
    await waitForAsync()

    // Fill in the day name
    const dayNameInput = formWrapper.find('#dayName')
    await dayNameInput.setValue('Push Day')

    // Click the Add Day button
    const addDayBtn = formWrapper.findAll('button').find((btn) => btn.text().includes('Add Day'))

    expect(addDayBtn?.exists()).toBe(true)
    await addDayBtn!.trigger('click')
    await flushPromises()
    await waitForAsync()
    await flushPromises()
    await nextTick()

    // Check Dexie DB for new exercise day
    const exerciseDays = await db.exerciseDays.toArray()
    expect(exerciseDays.length).toBe(3) // 2 existing + 1 new

    const newDay = exerciseDays.find((day) => day.name === 'Push Day')
    expect(newDay).toBeTruthy()
    expect(newDay!.name).toBe('Push Day')
    expect(newDay!.trainingPlanId).toBe(testPlan)
    expect(newDay!.order).toBe(3) // Should be 3 since there are already 2 days
  })

  it('does not create day with empty name', async () => {
    // Create Pinia instance
    const pinia = createPinia()

    // Create a test training plan
    const testPlan = await db.trainingPlans.add({
      name: 'Test Plan',
      note: 'Test note',
      order: 1,
    })

    // Set up router
    await router.push(`/training-plan/${testPlan}`)

    // Mount the form
    const formWrapper = mount(CreateDayForm, {
      props: {
        exerciseDays: [],
      },
      global: {
        plugins: [pinia, router],
      },
    })

    // Open the modal
    const modalStore = useModalStore()
    modalStore.open('create-day')
    await waitForAsync()

    // Try to submit with empty name
    const addDayBtn = formWrapper.findAll('button').find((btn) => btn.text().includes('Add Day'))

    await addDayBtn!.trigger('click')
    await flushPromises()
    await waitForAsync()

    // Check that no day was created in the database
    const exerciseDays = await db.exerciseDays.toArray()
    expect(exerciseDays.length).toBe(0)

    // Check that no event was emitted
    const addDayEvents = formWrapper.emitted('add-day')
    expect(addDayEvents).toBeFalsy()
  })
})
