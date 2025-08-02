/**
 * Simple Mock Data for Testing
 * Basic training plan data for feature tests
 */

import type { TrainingPlan } from '../../src/models/TrainingPlanModel'

// Simple test data - no faker, just hardcoded realistic data
export const mockTrainingPlans: TrainingPlan[] = [
  {
    id: 1,
    name: 'Upper Body Strength',
    note: 'Focus on chest, back, and arms',
    order: 1,
    exerciseDays: [],
  },
  {
    id: 2,
    name: 'Lower Body Power',
    note: 'Legs and glutes workout',
    order: 2,
    exerciseDays: [],
  },
  {
    id: 3,
    name: 'Full Body Circuit',
    note: 'Complete body workout',
    order: 3,
    exerciseDays: [],
  },
]

export const emptyTrainingPlans: TrainingPlan[] = []

export const singleTrainingPlan: TrainingPlan[] = [
  {
    id: 1,
    name: 'Test Plan',
    note: 'Simple test plan',
    order: 1,
    exerciseDays: [],
  },
]
