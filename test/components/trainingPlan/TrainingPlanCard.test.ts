import { describe, it, expect, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import TrainingPlanCard from '../../../src/components/domain-logic/training-plan/TrainingPlanCard.vue'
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

  describe('Edit Functionality', () => {
    it('should save training plan changes to database and update UI when edit is completed', async () => {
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

      // Get the component instance to directly call methods
      const component = wrapper.vm as any

      // Simulate entering edit mode
      component.isEditing = true
      component.editName = 'Updated Plan Name'
      component.editNote = 'Updated plan description'
      await flushPromises()

      // Call save method directly
      await component.handleSave()
      await waitForAsync()

      // Verify the database has been updated
      const updatedPlan = await db.trainingPlans.where('id').equals(testTrainingPlan.id!).first()
      expect(updatedPlan).toBeTruthy()
      expect(updatedPlan!.name).toBe('Updated Plan Name')
      expect(updatedPlan!.note).toBe('Updated plan description')

      // Component should exit edit mode
      expect(component.isEditing).toBe(false)

      // Verify the UI has been updated with new values
      expect(wrapper.text()).toContain('Updated Plan Name')
      expect(wrapper.text()).toContain('Updated plan description')

      // Verify edit inputs are no longer visible (component exited edit mode)
      expect(wrapper.find('input').exists()).toBe(false)
      expect(wrapper.find('textarea').exists()).toBe(false)
    })

    it('should not save to database when name is empty', async () => {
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

      const component = wrapper.vm as any

      // Simulate edit mode with empty name
      component.isEditing = true
      component.editName = ''
      component.editNote = 'Some description'
      await flushPromises()

      // Try to save
      await component.handleSave()
      await waitForAsync()

      // Should still be in edit mode
      expect(component.isEditing).toBe(true)

      // Database should remain unchanged
      const unchangedPlan = await db.trainingPlans.where('id').equals(testTrainingPlan.id!).first()
      expect(unchangedPlan!.name).toBe('Test Plan')
      expect(unchangedPlan!.note).toBe('Test description')
    })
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
