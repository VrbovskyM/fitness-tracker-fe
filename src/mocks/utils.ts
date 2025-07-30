/**
 * Mock data utilities and examples
 * Demonstrates how to use the faker.js mock data generators
 */
import { 
  generateUser, 
  generateExercise, 
  generateWorkoutExercise, 
  generateTrainingPlan,
  mockData 
} from './faker'

// Example: Create a new user
export const createNewUser = () => {
  return generateUser()
}

// Example: Create a custom exercise
export const createCustomExercise = (name: string, description?: string) => {
  return generateExercise(undefined, 1, {
    name,
    description: description || `Custom exercise: ${name}`
  })
}

// Example: Create a workout exercise from an existing exercise
export const createWorkoutFromExercise = (exerciseId: number, customColor?: string) => {
  const exercise = mockData.exercises.find(ex => ex.id === exerciseId)
  if (!exercise) {
    throw new Error(`Exercise with ID ${exerciseId} not found`)
  }
  
  return generateWorkoutExercise(undefined, exerciseId, 1, {
    exercise,
    color: customColor
  })
}

// Example: Create a quick training plan with specific exercises
export const createQuickPlan = (planName: string, exerciseNames: string[]) => {
  // Create exercises based on names
  const exercises = exerciseNames.map((name, index) => 
    generateExercise(1000 + index, 1, { name })
  )
  
  // Create workout exercises
  const workoutExercises = exercises.map((exercise, index) =>
    generateWorkoutExercise(2000 + index, exercise.id, 1, { exercise })
  )
  
  // Create a single day with all exercises
  const day = {
    id: 1,
    name: 'Full Workout',
    order: 1,
    exercises: workoutExercises
  }
  
  return generateTrainingPlan(3000, 1, {
    name: planName,
    exerciseDays: [day]
  })
}

// Example: Generate test data for development
export const generateDevelopmentData = () => {
  console.log('🎯 Generating development mock data...')
  
  // Generate some users
  const users = Array.from({ length: 3 }, () => generateUser())
  console.log('👥 Generated users:', users.map(u => u.name))
  
  // Generate some exercises
  const exercises = Array.from({ length: 10 }, () => generateExercise())
  console.log('💪 Generated exercises:', exercises.map(e => e.name))
  
  // Generate a training plan
  const plan = generateTrainingPlan()
  console.log('📋 Generated training plan:', plan.name)
  console.log('📅 Days:', plan.exerciseDays.map(d => d.name))
  
  return {
    users,
    exercises,
    trainingPlan: plan
  }
}

// Export existing mock data for easy access
export { mockData }
export default mockData
