/**
 * Simple Vitest Setup
 * Basic test environment configuration
 */

// Import fake-indexeddb FIRST, before any other imports
import 'fake-indexeddb/auto'

import { beforeEach, afterEach, vi } from 'vitest'
import { config } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { resetDatabase } from './utils/db-utils'

// Ensure IndexedDB is available globally
if (typeof global !== 'undefined') {
  const FDBFactory = require('fake-indexeddb/lib/FDBFactory')
  const FDBKeyRange = require('fake-indexeddb/lib/FDBKeyRange')

  global.indexedDB = new FDBFactory()
  global.IDBKeyRange = FDBKeyRange
}

// Simple global stubs for common components
config.global.stubs = {
  'router-link': true,
  'router-view': true,
  teleport: true,
}

// Clean up database before each test
beforeEach(async () => {
  // Reset IndexedDB state
  const FDBFactory = require('fake-indexeddb/lib/FDBFactory')
  global.indexedDB = new FDBFactory()

  // Create fresh Pinia instance for each test
  const pinia = createPinia()
  setActivePinia(pinia)

  try {
    await resetDatabase()
  } catch (error) {
    console.warn('Database reset failed, continuing with test:', error)
  }
})

// Additional cleanup after each test
afterEach(() => {
  // Any additional cleanup can go here
})
