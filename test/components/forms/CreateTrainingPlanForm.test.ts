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
  it('edits the existing plan only after saving a valid name', async () => {
    const data = { name: 'Original', note: 'Description', order: 2 }
    const plan = { ...data, id: Number(await db.trainingPlans.add(data)) }
    const wrapper = mount(CreateTrainingPlanForm, {
      props: { plan },
      global: { plugins: [createPinia()], provide: { trainingPlans: ref([plan]) } },
    })
    const store = useModalStore()
    store.open('create-training-plan')
    await waitForAsync()
    const name = wrapper.get<HTMLInputElement>('#planName')
    expect(name.element.value).toBe(plan.name)
    expect(wrapper.get<HTMLTextAreaElement>('#planNote').element.value).toBe(plan.note)
    await name.setValue(' ')
    const save = wrapper.findAll('button').find((btn) => btn.text().includes('Save Changes'))!
    expect(save.attributes('disabled')).toBeDefined()
    store.close('create-training-plan')
    await waitForAsync()
    store.open('create-training-plan')
    await waitForAsync()
    expect(wrapper.get<HTMLInputElement>('#planName').element.value).toBe('Original')
    await wrapper.get('#planName').setValue(' Updated ')
    await wrapper.get('#planNote').setValue('New note')
    expect(plan.name).toBe('Original')
    await wrapper
      .findAll('button')
      .find((btn) => btn.text().includes('Save Changes'))!
      .trigger('click')
    await waitForAsync()
    expect(await db.trainingPlans.toArray()).toEqual([
      { ...data, id: plan.id, name: 'Updated', note: 'New note' },
    ])
    expect(plan.name).toBe('Updated')
    expect(store.isOpen('create-training-plan')).toBe(false)
  })

  it('creates a new training plan and verifies it in database and emits push-training-plan event', async () => {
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

    // Check that the push-training-plan event was emitted with the correct data
    const addEvents = formWrapper.emitted('push-training-plan')
    expect(addEvents).toBeTruthy()
    expect(addEvents![0][0]).toMatchObject({
      name: 'Test Plan',
      note: 'Test description',
    })

    // Check that the modal was closed
    expect(modalStore.modals['create-training-plan']).toBe(false)
  })
})
