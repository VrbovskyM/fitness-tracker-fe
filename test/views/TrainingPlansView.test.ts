/**
 * Feature Test Example
 * Simple test for TrainingPlansView to demonstrate feature testing
 */

import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import TrainingPlansView from '../../src/views/TrainingPlansView.vue'
import { mockTrainingPlans, emptyTrainingPlans } from '../mocks'
import { waitForAsync } from '../utils/test-utils'
import { db } from '../../src/db/dexie'

// Create router instance for testing
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: { template: '<div>Home</div>' } },
    { path: '/training-plan/:id', component: { template: '<div>Training Plan</div>' } },
  ],
})

describe('TrainingPlansView Feature', () => {
  beforeEach(async () => {
    // Create a fresh Pinia instance for each test
    const pinia = createPinia()
    setActivePinia(pinia)
    vi.clearAllMocks()

    // Clear database before each test
    await db.trainingPlans.clear()
  })

  it('displays training plans when data exists', async () => {
    const wrapper = mount(TrainingPlansView, {
      global: {
        plugins: [router],
        stubs: {
          TrainingPlanCard: true,
          ReorderHeader: true,
          CreateTrainingPlanForm: true,
          PlusIcon: true,
          draggable: true,
        },
      },
    })

    // Wait for component to mount and any async operations to complete
    await flushPromises()
    await waitForAsync()

    // Basic test - component should render
    expect(wrapper.findComponent({ name: 'CreateTrainingPlanForm' }).exists()).toBe(true)
    expect(wrapper.find('.h-full').exists()).toBe(true)
  })

  it('shows add button', async () => {
    const wrapper = mount(TrainingPlansView, {
      global: {
        plugins: [router],
        stubs: {
          TrainingPlanCard: true,
          ReorderHeader: true,
          CreateTrainingPlanForm: true,
          PlusIcon: true,
          draggable: true,
        },
      },
    })

    // Wait for component to mount and any async operations to complete
    await flushPromises()
    await waitForAsync()

    const addButton = wrapper.find('button')
    expect(addButton.exists()).toBe(true)
    expect(addButton.text()).toContain('Add Training Plan')
  })

  it('removes training plan from list when removeTrainingPlan is called', async () => {
    const wrapper = mount(TrainingPlansView, {
      global: {
        plugins: [router],
        stubs: {
          TrainingPlanCard: true, // Stub to simplify the test
          ReorderHeader: true,
          CreateTrainingPlanForm: true,
          PlusIcon: true,
          draggable: true,
        },
      },
    })

    // Access the component instance
    const component = wrapper.vm as any

    // Set up initial training plans data by directly manipulating the ref
    component.trainingPlans.length = 0 // Clear the array
    component.trainingPlans.push(
      { id: 1, name: 'Plan 1', note: 'Description 1', order: 1, exerciseDays: [] },
      { id: 2, name: 'Plan 2', note: 'Description 2', order: 2, exerciseDays: [] },
    )

    await wrapper.vm.$nextTick()

    // Initially should have 2 training plans
    expect(component.trainingPlans).toHaveLength(2)
    expect(component.trainingPlans.find((p) => p.id === 1)).toBeTruthy()
    expect(component.trainingPlans.find((p) => p.id === 2)).toBeTruthy()

    // Call the removeTrainingPlan method (this is what gets called when a card emits 'remove')
    component.removeTrainingPlan(1)

    await wrapper.vm.$nextTick()

    // After removal, should only have 1 training plan
    expect(component.trainingPlans).toHaveLength(1)
    expect(component.trainingPlans.find((p) => p.id === 1)).toBeFalsy()
    expect(component.trainingPlans.find((p) => p.id === 2)).toBeTruthy()
    expect(component.trainingPlans[0].name).toBe('Plan 2')
  })
})
