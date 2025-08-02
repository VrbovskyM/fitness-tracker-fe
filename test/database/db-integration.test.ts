/**
 * Database Integration Test Example
 * Shows how to test with IndexedDB using Dexie
 */

import { describe, it, expect, beforeEach } from 'vitest'
import { db } from '../../src/db/dexie'
import { resetDatabase, seedDatabase, getTableData } from '../utils/db-utils'
import { testTrainingPlans, testUsers, fullTestData } from '../mocks/db-test-data'

describe('Database Integration Example', () => {
  beforeEach(async () => {
    // Database is automatically reset by setup.ts
    // But you can also reset manually if needed
    await resetDatabase()
  })

  it('should add and retrieve training plans', async () => {
    // Seed some test data
    await seedDatabase({
      users: testUsers,
      trainingPlans: testTrainingPlans,
    })

    // Test retrieval
    const plans = await getTableData('trainingPlans')
    expect(plans).toHaveLength(2)
    expect(plans[0].name).toBe('Upper Body Workout')
  })

  it('should work with repositories', async () => {
    // You can also test your repository classes directly
    const userId = await db.users.add(testUsers[0])
    const planId = await db.trainingPlans.add(testTrainingPlans[0])

    const plan = await db.trainingPlans.get(planId)
    expect(plan?.name).toBe('Upper Body Workout')
    expect(plan?.userId).toBe(1)
  })

  it('should seed full test dataset', async () => {
    await seedDatabase(fullTestData)

    // Check all tables have data
    const users = await getTableData('users')
    const plans = await getTableData('trainingPlans')
    const exercises = await getTableData('exercises')
    const days = await getTableData('exerciseDays')

    expect(users).toHaveLength(2)
    expect(plans).toHaveLength(2)
    expect(exercises).toHaveLength(3)
    expect(days).toHaveLength(3)
  })

  it('should have clean database between tests', async () => {
    // This test verifies that database is clean
    const plans = await getTableData('trainingPlans')
    expect(plans).toHaveLength(0)
  })
})
