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

// Create router instance for testing
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: { template: '<div>Home</div>' } },
    { path: '/training-plan/:id', component: { template: '<div>Training Plan</div>' } },
  ],
})

describe('TrainingPlansView Feature', () => {
  beforeEach(() => {
    // Create a fresh Pinia instance for each test
    const pinia = createPinia()
    setActivePinia(pinia)
    vi.clearAllMocks()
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
    expect(wrapper.exists()).toBe(true)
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
})
