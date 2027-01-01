import { beforeAll, expect, it } from 'vitest'
import { createApp } from 'vue'
import { db } from '@/db/dexie'
import { setupErrorHandlers } from '@/utils/errorHandlers'
import { logger } from '@/utils/logger'

const app = createApp({})
const vueFrame =
  '    at insert (http://localhost:5173/node_modules/.vite/deps/chunk-37TKBKMZ.js?v=f479f5a1:11949:16)'

beforeAll(() => setupErrorHandlers(app))

it('keeps the first dependency location when a rejection only has Vue frames', async () => {
  const reason = new TypeError("Cannot read properties of null (reading 'insertBefore')")
  reason.stack = [
    reason.toString(),
    vueFrame,
    '    at Object.process (http://localhost:5173/node_modules/.vite/deps/chunk-37TKBKMZ.js?v=f479f5a1:9669:11)',
  ].join('\n')
  window.dispatchEvent(Object.assign(new Event('unhandledrejection'), { reason }))

  const entry = await db.logs.toCollection().first()
  expect(entry?.source).toBe('chunk-37TKBKMZ.js:11949')
  expect(entry?.stack).toBe(reason.stack)
  expect(JSON.parse(String(entry?.additionalData))).toMatchObject({
    sourceFile: 'chunk-37TKBKMZ.js',
    sourceLine: '11949',
  })
})

it('prefers an app frame over Vue internals and removes Vite query parameters', async () => {
  const error = new Error('render failed')
  error.stack = [
    error.toString(),
    vueFrame,
    '    at http://localhost:5173/src/views/ProfileView.vue?t=123:42:9',
  ].join('\n')
  app.config.errorHandler!(error, null, 'render')

  const entry = await db.logs.toCollection().first()
  expect(entry?.source).toBe('ProfileView.vue:42')
  expect(JSON.parse(String(entry?.additionalData))).toMatchObject({
    sourceFile: 'ProfileView.vue',
    sourceLine: '42',
  })
})

it('uses the browser location when a global error has no stack', async () => {
  window.dispatchEvent(
    new ErrorEvent('error', {
      message: 'loading failed',
      filename: 'http://localhost:5173/src/main.ts?t=123',
      lineno: 23,
    }),
  )

  const entry = await db.logs.toCollection().first()
  expect(entry?.source).toBe('main.ts:23')
  expect(JSON.parse(String(entry?.additionalData))).toMatchObject({
    sourceFile: 'main.ts',
    sourceLine: '23',
  })
})

it('does not attribute a stackless rejection to the error handler', async () => {
  window.dispatchEvent(Object.assign(new Event('unhandledrejection'), { reason: 'failed' }))

  const entry = await db.logs.toCollection().first()
  expect(entry?.source).toBe('unknown')
  expect(JSON.parse(String(entry?.additionalData))).toMatchObject({
    sourceFile: 'unknown',
    sourceLine: 'unknown',
  })
})

it('keeps the caller as the source for manual logs', async () => {
  await logger.error('manual error')
  const entry = await db.logs.toCollection().first()
  expect(entry?.source).toMatch(/^errorHandlers\.test\.ts:\d+$/)
})
