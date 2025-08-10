import { describe, it, expect, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import CreateEditExerciseForm from '../../../src/components/forms/CreateEditExerciseForm.vue'
import { db } from '../../../src/db/dexie'
import { waitForAsync } from '../../utils/test-utils'
import { useModalStore } from '../../../src/stores/modalStore'
import { useDaySelectionStore } from '../../../src/stores/daySelectionStore'
import {
  testExerciseTemplates,
  testMuscleGroups,
  testTrainingPlans,
  testExerciseDays,
  testExercises,
  testProgressTracks,
  testProgressData,
} from '../../mocks/db-test-data'
// Create router instance for testing
const router = createRouter({
  history: createWebHistory(),
  routes: [{ path: '/training-plan/:id', component: { template: '<div>Training Plan</div>' } }],
})

// Helper to clear DB before each test
beforeEach(async () => {
  await db.exercises.clear()
  await db.exerciseDays.clear()
  await db.trainingPlans.clear()
  await db.exercises.clear()
  await db.muscleGroups.clear()
  await db.progressTracks.clear()
  await db.progressData.clear()
})

describe('CreateEditExerciseForm', () => {
  const setupTestData = async () => {
    // Add all test data to database
    await db.muscleGroups.bulkAdd(testMuscleGroups)
    await db.exerciseTemplates.bulkAdd(testExerciseTemplates)
    await db.trainingPlans.bulkAdd(testTrainingPlans)
    await db.exerciseDays.bulkAdd(testExerciseDays)
    await db.exercises.bulkAdd(testExercises)
    await db.progressTracks.bulkAdd(testProgressTracks)
    await db.progressData.bulkAdd(testProgressData)

    // Return the IDs from test data
    return {
      trainingPlanId: testTrainingPlans[0].id,
      exerciseDayId: testExerciseDays[0].id,
    }
  }

  const setupCleanTestData = async () => {
    // Add only the minimal data needed for creating new exercises (no existing workout exercises)
    await db.muscleGroups.bulkAdd(testMuscleGroups)
    await db.exerciseTemplates.bulkAdd(testExerciseTemplates)
    await db.trainingPlans.bulkAdd(testTrainingPlans)
    await db.exerciseDays.bulkAdd(testExerciseDays)
    // Don't add workout exercises, progress tracks, or progress data

    // Return the IDs from test data
    return {
      trainingPlanId: testTrainingPlans[0].id,
      exerciseDayId: testExerciseDays[0].id,
    }
  }

  const mountComponent = async (props: any = {}, useCleanData = false) => {
    // Import the TrainingPlanDetailView component
    const TrainingPlanDetailView = (await import('../../../src/views/TrainingPlanDetailView.vue'))
      .default

    const pinia = createPinia()
    const { trainingPlanId, exerciseDayId } = useCleanData
      ? await setupCleanTestData()
      : await setupTestData()

    // Set up router with training plan ID
    await router.push(`/training-plan/${trainingPlanId}`)

    // Mount the TrainingPlanDetailView instead of just the form
    const wrapper = mount(TrainingPlanDetailView, {
      global: {
        plugins: [pinia, router],
      },
    })

    // Set active day in workout store AFTER mounting the component
    const daySelectionStore = useDaySelectionStore(pinia)
    daySelectionStore.setActiveDayId(Number(trainingPlanId), Number(exerciseDayId))

    // If props are provided (for editing tests), we need to open the modal with the exercise
    if (props.exercise) {
      await waitForAsync()
      const modalStore = useModalStore()
      modalStore.open('create-edit-workout-exercise')

      // Find the form component and set the exercise prop
      const formComponent = wrapper.findComponent(CreateEditExerciseForm)
      if (formComponent.exists()) {
        await formComponent.setProps(props)
      }
    }

    return wrapper
  }

  describe('Creating New Exercise', () => {
    it('creates a new workout exercise and verifies it in database and UI', async () => {
      const wrapper = await mountComponent({}, true) // Use clean data setup

      // Verify initial state - should have NO workout exercises
      const initialWorkoutExercises = await db.exercises.toArray()
      expect(initialWorkoutExercises.length).toBe(0)

      const initialProgressTracks = await db.progressTracks.toArray()
      expect(initialProgressTracks.length).toBe(0)

      const initialProgressData = await db.progressData.toArray()
      expect(initialProgressData.length).toBe(0)

      // Verify no exercises are displayed initially in the TrainingPlanDetailView
      await waitForAsync()
      await flushPromises()

      // Give the component more time to load and render
      await new Promise((resolve) => setTimeout(resolve, 100))

      // Should have NO ExerciseCard components initially
      const initialExerciseCards = wrapper.findAllComponents({ name: 'ExerciseCard' })
      expect(initialExerciseCards.length).toBe(0)

      // Open the modal to create a new exercise
      const modalStore = useModalStore()
      const addExerciseButton = wrapper
        .findAll('button')
        .find((btn) => btn.text().includes('Add Exercise'))
      expect(addExerciseButton!.exists()).toBe(true)
      await addExerciseButton!.trigger('click')
      await waitForAsync()

      // The modal should now be open
      expect(modalStore.modals['create-edit-exercise']).toBe(true)

      // Find the form component within the view
      const formComponent = wrapper.findComponent(CreateEditExerciseForm)
      expect(formComponent.exists()).toBe(true)

      // Open the exercise search dropdown within the form
      const searchInput = formComponent.find('input[placeholder*="Search for exercise"]')
      expect(searchInput.exists()).toBe(true)
      await searchInput.trigger('click')
      await waitForAsync()
      await flushPromises()

      // Wait for dropdown items to render
      let exerciseItems
      let attempts = 0
      const maxAttempts = 10

      while (attempts < maxAttempts) {
        exerciseItems = formComponent.findAll('div.cursor-pointer')
        if (exerciseItems.length > 0) {
          const validItems = exerciseItems.filter((item) => {
            const text = item.text()
            return (
              text.includes(testExercises[0].name) && !text.includes('Create Own Exercise Template')
            )
          })
          if (validItems.length > 0) {
            break
          }
        }
        await new Promise((resolve) => setTimeout(resolve, 50))
        await waitForAsync()
        attempts++
      }

      console.log(
        'Exercise items:',
        exerciseItems.map((item) => item.text()),
      )
      const firstExerciseItem = exerciseItems.find((item) => {
        const text = item.text()
        // Make sure it contains an actual exercise name and is not the create button
        return (
          text.includes(testExercises[0].name) && !text.includes('Create Own Exercise Template')
        )
      })

      const selectedItem = firstExerciseItem
      expect(selectedItem?.exists()).toBe(true)
      await selectedItem!.trigger('click')
      await waitForAsync()

      // Verify exercise is selected in UI - look for the exercise name in the form component
      await waitForAsync()

      const selectedExerciseName = formComponent.find('h3[class*="font-semibold"]')
      expect(selectedExerciseName.exists()).toBe(true)
      // The exercise name should be displayed somewhere in the form component
      const componentText = formComponent.text()
      expect(componentText).toContain(testExercises[0].name)

      // Add a note
      const noteTextarea = formComponent.find('textarea')
      expect(noteTextarea.exists()).toBe(true)
      await noteTextarea.setValue('Test exercise note')

      // Add a progress track (set)
      const buttons = formComponent.findAll('button')
      const addButton = buttons.find((btn) => btn.text().includes('Add Set'))
      expect(addButton?.exists()).toBe(true)
      await addButton!.trigger('click')
      await waitForAsync()

      // Fill in weight and reps for the first set using IDs
      const formWeightInput = formComponent.find('input#form-weight-input')
      expect(formWeightInput.exists()).toBe(true)
      await formWeightInput.setValue('80')

      const formRepsInput = formComponent.find('input#form-reps-input')
      expect(formRepsInput.exists()).toBe(true)
      await formRepsInput.setValue('10')

      // Fill in set name
      const setNameInput = formComponent.find('input[placeholder*="Set name"]')
      if (setNameInput.exists()) {
        await setNameInput.setValue('Working Set')
      }

      const setNoteInput = formComponent.find('input#form-progress-note-input')
      if (setNoteInput.exists()) {
        await setNoteInput.setValue('Test set note for progress data')
      }

      // Save the exercise
      const saveBtn = buttons.find((btn) => btn.text().includes('Save'))
      expect(saveBtn?.exists()).toBe(true)

      await saveBtn!.trigger('click')

      await flushPromises()
      await waitForAsync()

      // Verify data was saved to database - should now have exactly 1 exercise
      const savedWorkoutExercises = await db.exercises.toArray()
      expect(savedWorkoutExercises.length).toBe(1)

      const savedExercise = savedWorkoutExercises[0] // First (and only) exercise
      expect(savedExercise).toMatchObject({
        exerciseId: testExercises[0].id,
        note: 'Test exercise note',
        order: expect.any(Number),
      })

      // Verify progress tracks were saved - should now have exactly 1 track
      const savedProgressTracks = await db.progressTracks.toArray()
      expect(savedProgressTracks.length).toBe(1)
      const newProgressTrack = savedProgressTracks[0] // First (and only) progress track
      expect(newProgressTrack).toMatchObject({
        workoutExerciseId: savedExercise.id,
        name: expect.stringContaining('Set'),
        order: 1,
      })

      // Verify progress data was saved - should now have exactly 1 progress data entry
      const savedProgressData = await db.progressData.toArray()
      expect(savedProgressData.length).toBe(1)
      const newProgressData = savedProgressData[0] // First (and only) progress data
      expect(newProgressData).toMatchObject({
        progressTrackId: newProgressTrack.id,
        weight: 80,
        reps: 10,
      })

      // Check that the modal was closed
      expect(modalStore.modals['create-edit-workout-exercise']).toBe(false)

      // Verify the new exercise appears in the TrainingPlanDetailView HTML
      await wrapper.vm.$nextTick()
      await waitForAsync()

      // Check that the new exercise appears as an ExerciseCard component - should now have exactly 1
      const updatedExerciseCards = wrapper.findAllComponents({ name: 'ExerciseCard' })

      // Should now have exactly 1 exercise card (started with 0)
      expect(updatedExerciseCards.length).toBe(1)

      // Verify the exercise name in the single ExerciseCard
      const exerciseCard = updatedExerciseCards[0] // Only one exercise card
      const exerciseNameElement = exerciseCard.find('h3.text-lg.font-semibold.text-white')
      expect(exerciseNameElement.exists()).toBe(true)
      expect(exerciseNameElement.text()).toBe(testExercises[0].name)

      // Verify the exercise note appears in the ExerciseCard (not in ProgressTrack)
      // The exercise note should be displayed somewhere in the ExerciseCard component
      const exerciseNoteText = exerciseCard.text()
      expect(exerciseNoteText).toContain('Test exercise note')

      // Verify the ProgressTrack component exists and has the correct weight/reps
      const progressTrackComponent = wrapper.findComponent({ name: 'ProgressTrack' })
      expect(progressTrackComponent.exists()).toBe(true)

      // Verify progress tracks weight and reps in the single ProgressTrack component using IDs
      const trackWeightInput = progressTrackComponent.find('input#weight-input')
      const trackRepsInput = progressTrackComponent.find('input#reps-input')
      const noteInput = progressTrackComponent.find('input#progress-note-input')

      expect(trackWeightInput.exists()).toBe(true)
      expect(trackRepsInput.exists()).toBe(true)
      expect(noteInput.exists()).toBe(true)
      expect((trackWeightInput.element as HTMLInputElement).value).toBe('80')
      expect((trackRepsInput.element as HTMLInputElement).value).toBe('10')
      expect((noteInput.element as HTMLInputElement).value).toBe('Test set note for progress data')
    })
  })

  describe('Editing Existing Exercise', () => {
    it('edits existing exercise', async () => {
      // Use setup data that includes existing workout exercises
      const wrapper = await mountComponent({}, false)

      // Verify initial state - should have 1 existing workout exercise
      const initialWorkoutExercises = await db.exercises.toArray()
      expect(initialWorkoutExercises.length).toBe(1)
      expect(initialWorkoutExercises[0]).toMatchObject({
        id: 1,
        exerciseId: 1,
        exerciseDayId: 1,
        order: 1,
        note: 'Focus on form',
      })

      const initialProgressTracks = await db.progressTracks.toArray()
      expect(initialProgressTracks.length).toBe(1)
      expect(initialProgressTracks[0]).toMatchObject({
        id: 1,
        workoutExerciseId: 1,
        name: 'Warm-up Set',
        order: 1,
      })

      const initialProgressData = await db.progressData.toArray()
      expect(initialProgressData.length).toBe(2)
      expect(initialProgressData[1]).toMatchObject({
        id: 2,
        progressTrackId: 1,
        weight: 20,
        reps: 8,
        note: 'Challenging set',
      })

      // Verify the existing exercise is displayed in the TrainingPlanDetailView
      await waitForAsync()
      await flushPromises()

      // Give the component time to load and render
      await new Promise((resolve) => setTimeout(resolve, 100))

      // Should have 1 ExerciseCard component initially
      const initialExerciseCards = wrapper.findAllComponents({ name: 'ExerciseCard' })
      expect(initialExerciseCards.length).toBe(1)

      // Verify the initial exercise name (Push ups)
      const initialExerciseCard = initialExerciseCards[0]
      const initialExerciseNameElement = initialExerciseCard.find(
        'h3.text-lg.font-semibold.text-white',
      )
      expect(initialExerciseNameElement.exists()).toBe(true)
      expect(initialExerciseNameElement.text()).toBe(testExercises[0].name) // 'Push ups'

      // Find and click the edit button on the ExerciseCard
      // First open the menu by clicking the menu button (⋯)
      const menuButton = initialExerciseCard
        .findAll('button')
        .find((btn) => btn.text().includes('⋯'))

      expect(menuButton?.exists()).toBe(true)
      await menuButton!.trigger('click')
      await waitForAsync()

      // find button which includes text Edit Exercise in some nested elements of this button
      const editExerciseBtns = initialExerciseCard
        .findAll('button')
        .filter((btn) => btn.text().includes('Edit Exercise'))

      expect(editExerciseBtns.length).toBe(1)
      await editExerciseBtns[0].trigger('click')
      await waitForAsync()

      // Verify modal is open and form is loaded with existing exercise data
      const modalStore = useModalStore()
      expect(modalStore.modals['create-edit-workout-exercise']).toBe(true)
      // Find the form component within the view
      const formComponent = wrapper.findComponent(CreateEditExerciseForm)
      expect(formComponent.exists()).toBe(true)

      // Verify the form shows current exercise (Push ups)
      const formText = formComponent.text()
      expect(formText).toContain(testExercises[0].name) // 'Push ups'

      // Verify the existing note is displayed
      const noteTextarea = formComponent.find('textarea')
      expect(noteTextarea.exists()).toBe(true)
      expect((noteTextarea.element as HTMLTextAreaElement).value).toBe('Focus on form')

      // Open the exercise search dropdown to change exercise
      const searchInput = formComponent.find(
        'input[placeholder*="Search for exercise"], input[placeholder*="Current:"]',
      )
      expect(searchInput.exists()).toBe(true)
      await searchInput.trigger('click')
      await waitForAsync()
      await flushPromises()

      // Wait for dropdown items to render and find the exercise item
      await new Promise((resolve) => setTimeout(resolve, 100))

      const newExerciseItem = formComponent.find(`#form-exercise-item${testExercises[1].id}`)
      expect(newExerciseItem?.exists()).toBe(true)
      await newExerciseItem!.trigger('click')
      await waitForAsync()

      // Verify the new exercise is selected (Pull ups)
      const updatedFormText = formComponent.text()
      expect(updatedFormText).toContain(testExercises[1].name) // 'Pull ups'

      // Change the exercise note
      await noteTextarea.setValue('Updated exercise note for Pull ups')

      // Delete the existing progress track first by finding the form-delete-set-button
      const deleteButton = formComponent.find('button#form-delete-set-button')
      expect(deleteButton.exists()).toBe(true)
      await deleteButton.trigger('click')

      // Assert here that there are zero progress tracks after deletion, only assert UI changes. Progress track doesnt have its own component, check for inputs
      const progressTrackInputs = formComponent.findAll(
        'input#form-weight-input, input#form-reps-input',
      )
      expect(progressTrackInputs.length).toBe(0)

      // Add a new progress track (set)
      const buttons = formComponent.findAll('button')
      const addButton = buttons.find((btn) => btn.text().includes('Add Set'))
      expect(addButton?.exists()).toBe(true)
      await addButton!.trigger('click')
      await waitForAsync()

      // Fill in new weight and reps for the new set
      const formWeightInput = formComponent.find('input#form-weight-input')
      expect(formWeightInput.exists()).toBe(true)
      await formWeightInput.setValue('100')

      const formRepsInput = formComponent.find('input#form-reps-input')
      expect(formRepsInput.exists()).toBe(true)
      await formRepsInput.setValue('12')

      // Fill in set name
      const setNameInput = formComponent.find('input[placeholder*="Set name"]')
      if (setNameInput.exists()) {
        await setNameInput.setValue('Heavy Set')
      }

      const setNoteInput = formComponent.find('input#form-progress-note-input')
      if (setNoteInput.exists()) {
        await setNoteInput.setValue('New heavy set note')
      }

      // Save the exercise
      const saveBtn = buttons.find((btn) => btn.text().includes('Save'))
      expect(saveBtn?.exists()).toBe(true)

      // ////////////////////////////////////////////////////////////////////////////
      //                SAVE BUTTON CLICK
      //////////////////////////////////////////////////////////////////////////////
      await saveBtn!.trigger('click')

      // Wait for all async operations to complete
      await flushPromises()
      await waitForAsync()
      await new Promise((resolve) => setTimeout(resolve, 100)) // Give DB operations time to complete

      // Verify data was updated in database
      const updatedWorkoutExercises = await db.exercises.toArray()
      expect(updatedWorkoutExercises.length).toBe(1) // Should still have 1 exercise

      const updatedExercise = updatedWorkoutExercises[0]
      expect(updatedExercise).toMatchObject({
        id: 1, // Same ID
        exerciseId: testExercises[1].id, // Changed from Push ups to Pull ups
        exerciseDayId: testExerciseDays[0].id,
        note: 'Updated exercise note for Pull ups', // Updated note
      })

      // Verify progress tracks were updated
      const updatedProgressTracks = await db.progressTracks.toArray()
      // The old track should be deleted and a new one created
      expect(updatedProgressTracks.length).toBe(1)
      const newProgressTrack = updatedProgressTracks[0]
      expect(newProgressTrack).toMatchObject({
        workoutExerciseId: updatedExercise.id,
        name: expect.stringContaining('Set'),
        order: 1,
      })

      // Verify progress data was updated
      const updatedProgressData = await db.progressData.toArray()
      console.log('Updated progress data:', updatedProgressData)

      expect(updatedProgressData.length).toBe(1) // Should have 1 new entry
      const newProgressData = updatedProgressData[0]
      expect(newProgressData).toMatchObject({
        progressTrackId: newProgressTrack.id,
        weight: 100,
        reps: 12,
        note: 'New heavy set note',
      })

      // Check that the modal was closed
      expect(modalStore.modals['create-edit-workout-exercise']).toBe(false)

      // Verify the updated exercise appears in the TrainingPlanDetailView
      await wrapper.vm.$nextTick()
      await waitForAsync()

      // Should still have 1 ExerciseCard component
      const finalExerciseCards = wrapper.findAllComponents({ name: 'ExerciseCard' })
      expect(finalExerciseCards.length).toBe(1)

      // Verify the updated exercise name (Pull ups) in the ExerciseCard
      const finalExerciseCard = finalExerciseCards[0]
      const finalExerciseNameElement = finalExerciseCard.find('h3.text-lg.font-semibold.text-white')
      expect(finalExerciseNameElement.exists()).toBe(true)
      expect(finalExerciseNameElement.text()).toBe(testExercises[1].name) // 'Pull ups'

      // Verify the updated exercise note appears in the ExerciseCard
      const finalExerciseCardText = finalExerciseCard.text()
      expect(finalExerciseCardText).toContain('Updated exercise note for Pull ups')

      // Verify the ProgressTrack component exists and has the updated weight/reps
      const progressTrackComponent = wrapper.findComponent({ name: 'ProgressTrack' })
      expect(progressTrackComponent.exists()).toBe(true)

      // Verify updated progress data in the ProgressTrack component
      const trackWeightInput = progressTrackComponent.find('input#weight-input')
      const trackRepsInput = progressTrackComponent.find('input#reps-input')
      const noteInput = progressTrackComponent.find('input#progress-note-input')

      expect(trackWeightInput.exists()).toBe(true)
      expect(trackRepsInput.exists()).toBe(true)
      expect(noteInput.exists()).toBe(true)
      expect((trackWeightInput.element as HTMLInputElement).value).toBe('100')
      expect((trackRepsInput.element as HTMLInputElement).value).toBe('12')
      expect((noteInput.element as HTMLInputElement).value).toBe('New heavy set note')
    })
  })
})
