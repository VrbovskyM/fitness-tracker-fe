# Simple Testing Guide for Vue 3 Fitness Tracker

A simple, straightforward testing setup for Vue 3 feature testing.

## Testing Philosophy

- **Feature tests over unit tests** - Test complete user flows
- **Simple mock data** - Hardcoded, realistic test data
- **Minimal mocking** - Only mock what's necessary
- **Build as you need** - Start simple, add complexity when required

## Project Structure

```
test/                          # Root-level test directory
├── setup.ts                   # Basic test configuration
├── utils/
│   ├── test-utils.ts         # Simple helper functions
│   └── db-utils.ts           # Database testing utilities
├── mocks/
│   ├── index.ts              # Mock data exports
│   ├── training-plan-mocks.ts # Simple test data
│   └── db-test-data.ts       # Database test data
├── components/
│   └── *.test.ts             # Basic component tests
├── views/
│   └── *.test.ts             # Feature tests for views
└── database/
    └── *.test.ts             # Database integration tests
```

## Available Scripts

```bash
npm run test:watch     # Run tests in watch mode
npm run test:run       # Run tests once
npm run test:coverage  # Run tests with coverage
```

## Testing Patterns

### 1. Simple Component Test

```typescript
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import MyComponent from '../../src/components/MyComponent.vue'

describe('MyComponent', () => {
  it('renders correctly', () => {
    const wrapper = mount(MyComponent, {
      props: { title: 'Test' },
    })

    expect(wrapper.text()).toContain('Test')
  })
})
```

### 2. Feature Test

```typescript
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import MyView from '../../src/views/MyView.vue'
import { waitForAsync } from '../utils/test-utils'

describe('MyView Feature', () => {
  it('displays data correctly', async () => {
    const wrapper = mount(MyView, {
      global: {
        stubs: {
          // Stub child components
          ChildComponent: true,
        },
      },
    })

    await waitForAsync()
    expect(wrapper.text()).toContain('Expected content')
  })
})
```

### 3. Database Test

```typescript
import { describe, it, expect } from 'vitest'
import { resetDatabase, seedDatabase, getTableData } from '../utils/db-utils'
import { testTrainingPlans, testUsers } from '../mocks/db-test-data'

describe('Database Feature', () => {
  it('can save and retrieve data', async () => {
    await seedDatabase({
      users: testUsers,
      trainingPlans: testTrainingPlans,
    })

    const plans = await getTableData('trainingPlans')
    expect(plans).toHaveLength(2)
  })
})
```

### 4. Using Mock Data

```typescript
import { mockTrainingPlans, testUsers, fullTestData } from '../mocks'

// Use the predefined mock data in your tests
const componentData = mockTrainingPlans
const dbData = fullTestData
```

## Simple Rules

### ✅ Do

- Test user-visible behavior
- Use simple, hardcoded mock data
- Stub child components when testing views
- Focus on the happy path first
- Write readable test names

### ❌ Don't

- Test implementation details
- Over-mock everything
- Write complex test logic
- Test third-party libraries
- Make tests too specific to component internals

## Getting Started

1. **Start with a simple test:**

   ```bash
   npm run test:watch
   ```

2. **Add mock data as needed:**

   ```typescript
   // In test/mocks/my-feature-mocks.ts
   export const myMockData = [{ id: 1, name: 'Test Item' }]
   ```

3. **Write feature tests:**

   ```typescript
   // Test the whole feature flow
   it('user can create and see new item', async () => {
     // Mount component
     // Interact with UI
     // Verify expected outcome
   })
   ```

4. **Expand when needed:**
   - Add more mock data scenarios
   - Add helper functions to utils
   - Add more assertions as features grow

Keep it simple and build complexity only when you need it! 🎯

## Database Testing

The project includes simple utilities for testing with IndexedDB/Dexie:

### Database Utilities

```typescript
import {
  resetDatabase, // Clear all data from all tables
  deleteDatabase, // Delete entire database
  seedDatabase, // Add test data to database
  getTableData, // Get all data from a table
  waitForDb, // Wait for db operations
} from '../utils/db-utils'
```

### Database Test Data

```typescript
import {
  testUsers, // Sample users
  testTrainingPlans, // Sample training plans
  testExercises, // Sample exercises
  fullTestData, // Complete dataset
} from '../mocks/db-test-data'
```

### Common Database Test Patterns

```typescript
// Reset database before each test (done automatically)
beforeEach(async () => {
  await resetDatabase()
})

// Seed test data
await seedDatabase({
  users: testUsers,
  trainingPlans: testTrainingPlans,
})

// Verify data
const plans = await getTableData('trainingPlans')
expect(plans).toHaveLength(2)
```

Database is automatically reset before each test via `setup.ts`. 💾
