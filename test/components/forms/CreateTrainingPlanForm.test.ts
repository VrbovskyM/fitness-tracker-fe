import { describe, it, expect, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import CreateTrainingPlanForm from '../../../src/components/forms/CreateTrainingPlanForm.vue'
import TrainingPlansView from '../../../src/views/TrainingPlansView.vue'
import { db } from '../../../src/db/dexie'
import { waitForAsync } from '../../utils/test-utils'

// Helper to clear DB before each test
beforeEach(async () => {
  await db.trainingPlans.clear()
})

describe('CreateTrainingPlanForm', () => {
  it('creates a new training plan and verifies it in Dexie and TrainingPlansView', async () => {
    // Mount the form
    const formWrapper = mount(CreateTrainingPlanForm)

    // Fill in form fields (adjust selectors as needed)
    const nameInput = formWrapper.find('#planName')
    await nameInput.setValue('Test Plan')

    // Click the Create Plan button
    const createButton = formWrapper.find('button[type="button"]:not(:first-child)')
    // If there are multiple buttons, select the one with text 'Create Plan'
    const createPlanBtn = formWrapper
      .findAll('button[type="button"]')
      .find((btn) => btn.text().includes('Create Plan'))
    await (createPlanBtn || createButton).trigger('click')
    await flushPromises()

    // Check Dexie DB for new plan
    const plans = await db.trainingPlans.toArray()
    expect(plans.some((plan: any) => plan.name === 'Test Plan')).toBe(true)

    // Mount the TrainingPlansView to check if card appears
    const viewWrapper = mount(TrainingPlansView, {
      global: {
        stubs: {
          TrainingPlanCard: false, // Render real card
          ReorderHeader: true,
          PlusIcon: true,
          draggable: true,
        },
      },
    })
    await waitForAsync()
    await flushPromises()

    // Check if the new card is rendered
    expect(viewWrapper.text()).toContain('Test Plan')
  })
})
