import { db } from '@/db/dexie'
import { getClientId, getClientVersion } from '@/utils/genericHelper'
import { LogModel } from '@/models/LogModel'
export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

class Logger {
  private sessionId: string
  private isLoggingError = false // Prevent infinite recursion

  constructor() {
    this.sessionId = this.generateSessionId()
  }

  private generateSessionId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  private async log(
    level: LogLevel,
    message: string,
    stack?: string,
    additionalData?: Record<string, string> | string,
    source = this.getSource(),
  ): Promise<void> {
    if (additionalData && typeof additionalData === 'object') {
      additionalData = JSON.stringify(additionalData)
    }
    const logEntry: LogModel = {
      message,
      level,
      timestamp: new Date().toISOString(),
      stack,
      source,
      url: window.location.href,
      userAgent: navigator.userAgent,
      sessionId: this.sessionId,
      clientId: getClientId(),
      clientVersion: getClientVersion(),
      additionalData: additionalData,
    }

    try {
      await db.logs.add(logEntry)

      // Also log to console for development
      if (import.meta.env.MODE === 'development') {
        const consoleMethod = level === 'debug' ? 'log' : level
        console[consoleMethod](`[${level.toUpperCase()}]`, message, stack || '')
      }
    } catch (error) {
      // Prevent infinite recursion when logging database errors
      if (!this.isLoggingError) {
        this.isLoggingError = true
        console.error('Failed to save log to database:', error)
        this.isLoggingError = false
      }
      // Always fallback to console
      console[level === 'debug' ? 'log' : level](`[${level.toUpperCase()}]`, message)
    }
  }

  private getSource(): string {
    const error = new Error()
    const stack = error.stack
    if (!stack) return 'unknown'

    const lines = stack.split('\n')

    // Find the first line that's not from logger.ts and not from the convenience functions
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i]

      // Skip logger.ts lines and also skip lines that are just calling the convenience functions
      const isLoggerFile = line.includes('logger.ts')
      const isLoggerClass = line.includes('Logger.')
      const isConvenienceFunction = line.includes('Object.') && line.includes('logger.ts')

      if (!isLoggerFile && !isLoggerClass && !isConvenienceFunction) {
        // Extract file and line number
        const match = line.match(/at .* \((.+):(\d+):(\d+)\)/) || line.match(/at (.+):(\d+):(\d+)/)

        if (match) {
          const [, file, lineNum] = match
          // Get just the filename, not the full path, and remove Vite's query parameters
          let filename = file.split('/').pop()?.split('\\').pop() || file
          // Remove Vite's hot reload query parameters (e.g., ?t=1758055243516)
          filename = filename.split('?')[0]
          return `${filename}:${lineNum}`
        }
      }
    }

    return 'unknown'
  }

  // Public logging methods
  debug(message: string): Promise<void> {
    return this.log('debug', message)
  }

  info(message: string): Promise<void> {
    return this.log('info', message)
  }

  warn(message: string, stack?: string): Promise<void> {
    return this.log('warn', message, stack)
  }

  error(
    message: string,
    stack?: string,
    additionalData?: Record<string, string> | string,
    source?: string,
  ): Promise<void> {
    return this.log('error', message, stack, additionalData, source)
  }

  // Log an error object directly
  logError(error: Error | unknown, message?: string): Promise<void> {
    const errorMessage = message || (error instanceof Error ? error.message : String(error))
    const stack = error instanceof Error ? error.stack : undefined

    return this.log('error', errorMessage, stack)
  }
}

// Export singleton instance
export const logger = new Logger()

// Export convenience functions
export const log = {
  debug: (message: string) => logger.debug(message),
  info: (message: string) => logger.info(message),
  warn: (message: string, stack?: string) => logger.warn(message, stack),
  error: (message: string, stack?: string) => logger.error(message, stack),
  logError: (error: Error | unknown, message?: string) => logger.logError(error, message),
}
