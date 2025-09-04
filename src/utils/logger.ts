import { db } from '@/db/dexie'

export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

export interface LogEntry {
  message: string
  level: LogLevel
  timestamp: string
  stack?: string
  source?: string
  userId?: string
  url?: string
  userAgent?: string
  sessionId?: string
  [key: string]: any // Allow additional custom properties
}

class Logger {
  private sessionId: string

  constructor() {
    this.sessionId = this.generateSessionId()
  }

  private generateSessionId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  private async log(level: LogLevel, message: string, stack?: string, extra?: Record<string, any>): Promise<void> {
    const logEntry: LogEntry = {
      message,
      level,
      timestamp: new Date().toISOString(),
      stack,
      source: this.getSource(),
      url: window.location.href,
      userAgent: navigator.userAgent,
      sessionId: this.sessionId,
      ...extra
    }

    try {
      // Store in IndexedDB
      await db.logs.add({ 
        data: JSON.stringify(logEntry),
        level,
        timestamp: logEntry.timestamp
      })

      // Also log to console for development
      if (process.env.NODE_ENV === 'development') {
        const consoleMethod = level === 'debug' ? 'log' : level
        console[consoleMethod](`[${level.toUpperCase()}]`, message, logEntry)
      }
    } catch (error) {
      // Fallback to console if DB fails
      console.error('Failed to save log to database:', error)
      console[level === 'debug' ? 'log' : level](`[${level.toUpperCase()}]`, message)
    }
  }

  private getSource(): string {
    const error = new Error()
    const stack = error.stack
    if (!stack) return 'unknown'

    const lines = stack.split('\n')
    // Skip the first few lines (Error constructor, this method, etc.)
    const relevantLine = lines[3] || lines[2] || 'unknown'
    
    // Extract file and line number
    const match = relevantLine.match(/at .* \((.+):(\d+):(\d+)\)/) || 
                  relevantLine.match(/at (.+):(\d+):(\d+)/)
    
    if (match) {
      const [, file, line] = match
      const filename = file.split('/').pop() || file
      return `${filename}:${line}`
    }
    
    return 'unknown'
  }

  // Public logging methods
  debug(message: string, extra?: Record<string, any>): Promise<void> {
    return this.log('debug', message, undefined, extra)
  }

  info(message: string, extra?: Record<string, any>): Promise<void> {
    return this.log('info', message, undefined, extra)
  }

  warn(message: string, stack?: string, extra?: Record<string, any>): Promise<void> {
    return this.log('warn', message, stack, extra)
  }

  error(message: string, stack?: string, extra?: Record<string, any>): Promise<void> {
    return this.log('error', message, stack, extra)
  }

  // Log an error object directly
  logError(error: Error | unknown, message?: string, extra?: Record<string, any>): Promise<void> {
    const errorMessage = message || (error instanceof Error ? error.message : String(error))
    const stack = error instanceof Error ? error.stack : undefined
    
    const errorExtra = {
      errorName: error instanceof Error ? error.name : 'Unknown',
      errorObj: JSON.stringify(error, Object.getOwnPropertyNames(error)),
      ...extra
    }

    return this.log('error', errorMessage, stack, errorExtra)
  }

  // Get recent logs (useful for debugging)
  async getRecentLogs(limit: number = 50, level?: LogLevel): Promise<LogEntry[]> {
    try {
      let query = db.logs.orderBy('timestamp').reverse().limit(limit)
      
      if (level) {
        query = db.logs.where('level').equals(level).reverse().limit(limit)
      }

      const logs = await query.toArray()
      return logs.map(log => JSON.parse(log.data))
    } catch (error) {
      console.error('Failed to retrieve logs:', error)
      return []
    }
  }

  // Clear old logs (for cleanup)
  async clearOldLogs(daysToKeep: number = 7): Promise<void> {
    try {
      const cutoffDate = new Date()
      cutoffDate.setDate(cutoffDate.getDate() - daysToKeep)
      
      await db.logs.where('timestamp').below(cutoffDate.toISOString()).delete()
    } catch (error) {
      console.error('Failed to clear old logs:', error)
    }
  }
}

// Export singleton instance
export const logger = new Logger()

// Export convenience functions
export const log = {
  debug: (message: string, extra?: Record<string, any>) => logger.debug(message, extra),
  info: (message: string, extra?: Record<string, any>) => logger.info(message, extra),
  warn: (message: string, stack?: string, extra?: Record<string, any>) => logger.warn(message, stack, extra),
  error: (message: string, stack?: string, extra?: Record<string, any>) => logger.error(message, stack, extra),
  logError: (error: Error | unknown, message?: string, extra?: Record<string, any>) => logger.logError(error, message, extra),
}