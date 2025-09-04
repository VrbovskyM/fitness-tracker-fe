import { describe, it, expect, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia } from 'pinia'
import CreateTrainingPlanForm from '../../../src/components/domain/training-plan/CreateTrainingPlanForm.vue'
import { db } from '../../../src/db/dexie'
import { waitForAsync } from '../../utils/test-utils'
import { useModalStore } from '../../../src/stores/modalStore'
import { ref } from 'vue'

// Helper to clear DB before each test
beforeEach(async () => {
  await db.trainingPlans.clear()
})

describe('CreateTrainingPlanForm', () => {
  it('creates a new training plan and verifies it in database and emits add event', async () => {
    // Create Pinia instance
    const pinia = createPinia()

    // Mount the form with proper setup
    const formWrapper = mount(CreateTrainingPlanForm, {
      global: {
        plugins: [pinia],
        provide: {
          trainingPlans: ref([]),
        },
      },
    })

    // Open the modal so the form is visible
    const modalStore = useModalStore()
    modalStore.open('create-training-plan')
    await waitForAsync()

    // Fill in form fields
    const nameInput = formWrapper.find('#planName')
    await nameInput.setValue('Test Plan')

    // Optional: Fill in description
    const noteInput = formWrapper.find('#planNote')
    await noteInput.setValue('Test description')

    // Click the Create Plan button
    const createPlanBtn = formWrapper
      .findAll('button[type="button"]')
      .find((btn) => btn.text().includes('Create Plan'))

    expect(createPlanBtn?.exists()).toBe(true)
    await createPlanBtn!.trigger('click')
    await flushPromises()
    await waitForAsync()

    // Check Dexie DB for new plan
    const plans = await db.trainingPlans.toArray()
    expect(plans.length).toBe(1)
    expect(plans[0].name).toBe('Test Plan')
    expect(plans[0].note).toBe('Test description')

    // Check that the add event was emitted with the correct data
    const addEvents = formWrapper.emitted('add')
    expect(addEvents).toBeTruthy()
    expect(addEvents![0][0]).toMatchObject({
      name: 'Test Plan',
      note: 'Test description',
    })

    // Check that the modal was closed
    expect(modalStore.modals['create-training-plan']).toBe(false)
  })
})
