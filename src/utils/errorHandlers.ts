import { logger } from './logger'
import type { App } from 'vue'

// Helper function to check if error is related to DexieJS/IndexedDB
function isDexieOrIndexedDBError(error: unknown, message?: string): boolean {
  const errorStr = String(error).toLowerCase()
  const messageStr = (message || '').toLowerCase()
  const stackStr = (error instanceof Error ? error.stack || '' : '').toLowerCase()

  const dexieKeywords = ['dexie', 'indexeddb', 'idbdatabase', 'idbobjectstore', 'idbtransaction']

  return dexieKeywords.some(
    (keyword) =>
      errorStr.includes(keyword) || messageStr.includes(keyword) || stackStr.includes(keyword),
  )
}

// Parse the stack trace to get better source information
function parseErrorSource(error: Error | null): { file: string; line: string } {
  if (!error?.stack) return { file: 'unknown', line: 'unknown' }

  const lines = error.stack.split('\n')
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i]
    // Skip internal browser/framework lines
    if (
      line.includes('chrome-extension://') ||
      line.includes('node_modules') ||
      line.includes('<anonymous>') ||
      line.includes('webpack://')
    ) {
      continue
    }

    // Try to extract file and line info
    const match = line.match(/at .* \((.+):(\d+):(\d+)\)/) || line.match(/at (.+):(\d+):(\d+)/)
    if (match) {
      const [, file, lineNum] = match
      let filename = file.split('/').pop()?.split('\\').pop() || file
      // Remove Vite's query parameters
      filename = filename.split('?')[0]
      return { file: filename, line: lineNum }
    }
  }
  return { file: 'unknown', line: 'unknown' }
}

// Parse the stack trace for promise rejections
function parsePromiseErrorSource(reason: unknown): { file: string; line: string } {
  if (
    !reason ||
    typeof reason !== 'object' ||
    !('stack' in reason) ||
    typeof reason.stack !== 'string'
  ) {
    return { file: 'unknown', line: 'unknown' }
  }

  const lines = reason.stack.split('\n')
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i]
    // Skip internal browser/framework lines
    if (
      line.includes('chrome-extension://') ||
      line.includes('node_modules') ||
      line.includes('<anonymous>') ||
      line.includes('webpack://')
    ) {
      continue
    }

    // Try to extract file and line info
    const match = line.match(/at .* \((.+):(\d+):(\d+)\)/) || line.match(/at (.+):(\d+):(\d+)/)
    if (match) {
      const [, file, lineNum] = match
      let filename = file.split('/').pop()?.split('\\').pop() || file
      // Remove Vite's query parameters
      filename = filename.split('?')[0]
      return { file: filename, line: lineNum }
    }
  }
  return { file: 'unknown', line: 'unknown' }
}

// Setup Vue error handler
export function setupVueErrorHandler(app: App): void {
  app.config.errorHandler = (err: unknown, instance, info: string) => {
    const message = err instanceof Error ? err.message : String(err)

    // Skip DexieJS/IndexedDB errors as they're logged elsewhere
    if (isDexieOrIndexedDBError(err, message)) {
      return
    }

    const stack = err instanceof Error ? err.stack : undefined
    const errorSource = parseErrorSource(err instanceof Error ? err : null)

    const additionalData = JSON.stringify({
      component: instance?.$?.type?.name || 'Unknown Component',
      info: info,
      sourceFile: errorSource.file,
      sourceLine: errorSource.line,
      timestamp: new Date().toISOString(),
    })

    logger.error(message, stack, additionalData)
  }
}

// Setup global JavaScript error handler
export function setupGlobalErrorHandler(): void {
  window.addEventListener('error', (event: ErrorEvent) => {
    const message = event.message

    // Skip DexieJS/IndexedDB errors as they're logged elsewhere
    if (isDexieOrIndexedDBError(event.error, message)) {
      return
    }

    const stack = event.error?.stack
    const errorSource = parseErrorSource(event.error)

    const additionalData = JSON.stringify({
      sourceFile: errorSource.file,
      sourceLine: errorSource.line,
      originalFilename: event.filename || 'unknown',
      originalLine: event.lineno?.toString() || '0',
      originalColumn: event.colno?.toString() || '0',
      userAgent: navigator.userAgent,
      url: window.location.href,
      timestamp: new Date().toISOString(),
    })

    logger.error(message, stack, additionalData)
  })
}

// Setup unhandled promise rejection handler
export function setupPromiseRejectionHandler(): void {
  window.addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
    const message = `Unhandled Promise Rejection: ${event.reason}`

    // Skip DexieJS/IndexedDB errors as they're logged elsewhere
    if (isDexieOrIndexedDBError(event.reason, message)) {
      return
    }

    const stack = event.reason?.stack
    const errorSource = parsePromiseErrorSource(event.reason)

    const additionalData = JSON.stringify({
      sourceFile: errorSource.file,
      sourceLine: errorSource.line,
      reasonType: typeof event.reason,
      reasonString: event.reason?.toString(),
      url: window.location.href,
      timestamp: new Date().toISOString(),
    })

    logger.error(message, stack, additionalData)
  })
}

// Setup all error handlers
export function setupErrorHandlers(app: App): void {
  setupVueErrorHandler(app)
  setupGlobalErrorHandler()
  setupPromiseRejectionHandler()
}
