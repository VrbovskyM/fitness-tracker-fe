/**
 * Simple Test Utilities
 * Basic helpers for Vue component testing
 */

import { nextTick } from 'vue'

// Re-export database utilities
export * from './db-utils'

/**
 * Wait for async operations to complete
 */
export async function waitForAsync(): Promise<void> {
  await nextTick()
  await new Promise((resolve) => setTimeout(resolve, 0))
}
