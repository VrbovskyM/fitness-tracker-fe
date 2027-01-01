import { describe, it, expect, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import TrainingPlanCard from '../../../src/components/domain/training-plan/TrainingPlanCard.vue'
import type { TrainingPlan } from '../../../src/models/TrainingPlanModel'
import { db } from '../../../src/db/dexie'
import { waitForAsync } from '../../utils/test-utils'

describe('TrainingPlanCard', () => {
  let testTrainingPlan: TrainingPlan

  beforeEach(async () => {
    // Create fresh Pinia instance for each test
    const pinia = createPinia()
    setActivePinia(pinia)

    // Clear database
    await db.trainingPlans.clear()

    // Create a test training plan in the database
    const planId = await db.trainingPlans.add({
      name: 'Test Plan',
      note: 'Test description',
      order: 1,
    })

    testTrainingPlan = {
      id: Number(planId),
      name: 'Test Plan',
      note: 'Test description',
      order: 1,
      exerciseDays: [],
    }
  })

  describe('Basic Functionality', () => {
    it('should display training plan information correctly', async () => {
      const wrapper = mount(TrainingPlanCard, {
        props: {
          trainingPlan: testTrainingPlan,
        },
        global: {
          stubs: {
            PopupMenu: true,
            PopupItem: true,
            PopupDivider: true,
            EditExerciseDaysModal: true,
            DragHandle: true,
          },
        },
      })

      // Should display training plan name and note
      expect(wrapper.text()).toContain('Test Plan')
      expect(wrapper.text()).toContain('Test description')

      // Should display correct days count
      expect(wrapper.text()).toContain('0 Days')

      // Should display correct exercises count
      expect(wrapper.text()).toContain('0 Exercises')
    })

    it('should display training plan with exercise days correctly', async () => {
      // Create a training plan with exercise days for more realistic testing
      const planWithExercises = {
        ...testTrainingPlan,
        exerciseDays: [
          {
            id: 1,
            name: 'Day 1',
            exercises: [
              { id: 1, name: 'Exercise 1' },
              { id: 2, name: 'Exercise 2' },
            ],
          },
          { id: 2, name: 'Day 2', exercises: [{ id: 3, name: 'Exercise 3' }] },
        ],
      }

      const wrapper = mount(TrainingPlanCard, {
        props: {
          trainingPlan: planWithExercises,
        },
        global: {
          stubs: {
            PopupMenu: true,
            PopupItem: true,
            PopupDivider: true,
            EditExerciseDaysModal: true,
            DragHandle: true,
          },
        },
      })

      // Should display training plan name and note
      expect(wrapper.text()).toContain('Test Plan')
      expect(wrapper.text()).toContain('Test description')

      // Should display correct days count
      expect(wrapper.text()).toContain('2 Days')

      // Should display correct exercises count (sum of all exercises across days)
      expect(wrapper.text()).toContain('3 Exercises')
    })
  })

  it('dims the plan and highlights the drag handle only while reordering', async () => {
    const wrapper = mount(TrainingPlanCard, { props: { trainingPlan: testTrainingPlan } })
    await wrapper.setProps({ isReorderMode: true })
    expect(wrapper.get('.drag-handle').classes()).toContain('glowing-dots')
    expect(wrapper.get('.opacity-65').classes()).toContain('pointer-events-none')
    await wrapper.setProps({ isReorderMode: false })
    expect(wrapper.find('.drag-handle').exists()).toBe(false)
    expect(wrapper.find('.opacity-65').exists()).toBe(false)
  })

  it('requests editing without showing inline inputs', () => {
    const wrapper = mount(TrainingPlanCard, { props: { trainingPlan: testTrainingPlan } })
    wrapper.getComponent({ name: 'TrainingPlanActions' }).vm.$emit('edit')
    expect(wrapper.emitted('edit')).toHaveLength(1)
    expect(wrapper.find('input').exists()).toBe(false)
  })

  describe('Delete Functionality', () => {
    it('should delete training plan from database and emit remove event', async () => {
      const wrapper = mount(TrainingPlanCard, {
        props: {
          trainingPlan: testTrainingPlan,
        },
        global: {
          stubs: {
            PopupMenu: true,
            PopupItem: true,
            PopupDivider: true,
            EditExerciseDaysModal: true,
            DragHandle: true,
          },
        },
      })

      // Verify plan exists in database before deletion
      const planBeforeDelete = await db.trainingPlans
        .where('id')
        .equals(testTrainingPlan.id!)
        .first()
      expect(planBeforeDelete).toBeTruthy()

      // Call the delete method directly
      const component = wrapper.vm as any
      await component.removeTrainingPlan()
      await flushPromises()
      await waitForAsync()

      // Check that remove event was emitted
      expect(wrapper.emitted('remove')).toBeTruthy()
      expect(wrapper.emitted('remove')![0]).toEqual([testTrainingPlan.id])

      // Verify the plan has been deleted from the database
      const planAfterDelete = await db.trainingPlans
        .where('id')
        .equals(testTrainingPlan.id!)
        .first()
      expect(planAfterDelete).toBeUndefined()
    })

    it('should not delete if training plan has no id', async () => {
      const planWithoutId = { ...testTrainingPlan, id: undefined }

      const wrapper = mount(TrainingPlanCard, {
        props: {
          trainingPlan: planWithoutId,
        },
        global: {
          stubs: {
            PopupMenu: true,
            PopupItem: true,
            PopupDivider: true,
            EditExerciseDaysModal: true,
            DragHandle: true,
          },
        },
      })

      const component = wrapper.vm as any
      await component.removeTrainingPlan()
      await flushPromises()

      // Should not emit remove event
      expect(wrapper.emitted('remove')).toBeFalsy()
    })
  })
})
