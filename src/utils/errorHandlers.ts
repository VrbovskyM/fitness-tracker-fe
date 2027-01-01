import type { App } from 'vue'
import { logger } from '@/utils/logger'

interface IErrorSource {
  file: string
  line: string
}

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

function getFilename(path: string): string {
  return path.split('?')[0].split(/[/\\]/).pop() || 'unknown'
}

function parseErrorSource(stack?: string): IErrorSource | undefined {
  let dependency: IErrorSource | undefined
  for (const frame of stack?.split('\n') ?? []) {
    if (
      frame.includes('chrome-extension://') ||
      frame.includes('<anonymous>') ||
      frame.includes('webpack://')
    ) {
      continue
    }

    const match = frame.match(/(?:^\s*at (?:.* \()?|@)(.+):(\d+):\d+\)?$/)
    if (!match) continue

    const [, path, line] = match
    const source = { file: getFilename(path), line }
    if (!path.includes('node_modules')) return source
    dependency ??= source
  }
  return dependency
}

function logUnhandledError(
  message: string,
  rawStack: unknown,
  details: Record<string, string>,
  event?: ErrorEvent,
): void {
  const stack = typeof rawStack === 'string' ? rawStack : undefined
  const source =
    parseErrorSource(stack) ??
    (event?.filename && event.lineno
      ? { file: getFilename(event.filename), line: String(event.lineno) }
      : undefined)

  const additionalData = {
    ...details,
    sourceFile: source?.file ?? 'unknown',
    sourceLine: source?.line ?? 'unknown',
    timestamp: new Date().toISOString(),
  }
  logger.error(message, stack, additionalData, source ? `${source.file}:${source.line}` : 'unknown')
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
    logUnhandledError(message, stack, {
      component: instance?.$?.type?.name || 'Unknown Component',
      info,
    })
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

    logUnhandledError(
      message,
      event.error?.stack,
      {
        originalFilename: event.filename || 'unknown',
        originalLine: event.lineno?.toString() || '0',
        originalColumn: event.colno?.toString() || '0',
        userAgent: navigator.userAgent,
        url: window.location.href,
      },
      event,
    )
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

    logUnhandledError(message, event.reason?.stack, {
      reasonType: typeof event.reason,
      reasonString: event.reason?.toString(),
      url: window.location.href,
    })
  })
}

// Setup all error handlers
export function setupErrorHandlers(app: App): void {
  setupVueErrorHandler(app)
  setupGlobalErrorHandler()
  setupPromiseRejectionHandler()
}
