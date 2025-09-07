/* eslint-disable @typescript-eslint/no-unused-vars */
import { db } from '@/db/dexie'
import { logger } from '@/utils/logger'
import { httpClient } from '@/api/httpClient'
import type { LogModel } from '@/models/LogModel'

// Configuration for log uploads
interface LogUploadConfig {
  batchSize: number
  intervalMinutes: number
  maxRetries: number
  uploadUrl: string
}

const DEFAULT_CONFIG: LogUploadConfig = {
  batchSize: 2,
  intervalMinutes: 10, // 0.5 minutes = 30 seconds for testing; change to 10 for production
  maxRetries: 1,
  uploadUrl: '/uploadLogs',
}

class LogUploadService {
  private config: LogUploadConfig
  private intervalId: number | null = null
  private isUploading = false
  private isOnline = navigator.onLine

  constructor(config: Partial<LogUploadConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
    this.setupOnlineListener()
  }

  /**
   * Start automatic log uploads
   */
  start(): void {
    if(import.meta.env.MODE === 'development'){
      return
    }
    if (this.intervalId) {
      console.warn('Log upload service is already running')
      return
    }

    // Initial upload attempt
    this.uploadLogs()

    // Set up interval for periodic uploads
    this.intervalId = window.setInterval(
      () => {
        this.uploadLogs()
      },
      this.config.intervalMinutes * 60 * 1000,
    )

    console.log(
      `Log upload service started - uploading ${this.config.batchSize} logs every ${this.config.intervalMinutes} minutes`,
    )
  }

  /**
   * Stop automatic log uploads
   */
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
      console.log('Log upload service stopped')
    }
  }

  /**
   * Set up online/offline event listeners
   */
  private setupOnlineListener(): void {
    window.addEventListener('online', () => {
      this.isOnline = true
      this.uploadLogs()
    })

    window.addEventListener('offline', () => {
      this.isOnline = false
    })
  }

  /**
   * Get a batch of logs to upload
   */
  private async getLogBatch(): Promise<LogModel[]> {
    try {
      const logs = await db.logs.orderBy('timestamp').limit(this.config.batchSize).toArray()

      // Remove 'id' property from each log
      return logs.map(({ id, ...rest }) => rest)
    } catch (error) {
      logger.logError(error, 'Failed to retrieve logs from database')
      return []
    }
  }

  /**
   * Delete uploaded logs from the database
   */
  private async deleteUploadedLogs(logIds: number[]): Promise<void> {
    try {
      await db.logs.bulkDelete(logIds)
      console.log(`Successfully deleted ${logIds.length} uploaded logs from local database`)
    } catch (error) {
      logger.error(
        `Failed to delete uploaded logs from database (logIds: ${logIds.length})`,
        error instanceof Error ? error.stack : String(error)
      )
    }
  }

  /**
   * Upload logs to the backend
   */
  private async uploadLogBatch(logs: LogModel[]): Promise<boolean> {
    if (logs.length === 0) {
      return true
    }

    try {

      const response = await httpClient.post(this.config.uploadUrl, {logs})

      if (response.status >= 200 && response.status < 300) {
        console.log(`Successfully uploaded ${logs.length} logs to backend`)
        return true
      } else {
        console.error(`Failed to upload logs - HTTP ${response.status}`)
        return false
      }
    } catch (error) {
      console.error('Error uploading logs:', error)
      return false
    }
  }

  /**
   * Main upload logic with retry mechanism
   */
  private async uploadLogs(): Promise<void> {
    if (this.isUploading || !this.isOnline) {
      return
    }

    this.isUploading = true

    try {
      const logs = await this.getLogBatch()

      if (logs.length === 0) {
        return
      }

      console.log(`Attempting to upload ${logs.length} logs...`)

      // Retry logic
      let success = false
      let lastError: Error | unknown = null

      for (let attempt = 1; attempt <= this.config.maxRetries; attempt++) {
        try {
          success = await this.uploadLogBatch(logs)

          if (success) {
            // Delete logs from local database on successful upload
            const logIds = logs.map((log) => log.id!).filter((id) => id !== undefined)
            await this.deleteUploadedLogs(logIds)
            break
          } else {
            throw new Error(`Upload failed with HTTP error`)
          }
        } catch (error) {
          lastError = error
          console.warn(`Log upload attempt ${attempt}/${this.config.maxRetries} failed:`, error)

          if (attempt < this.config.maxRetries) {
            // Wait before retry (exponential backoff)
            const delay = Math.pow(2, attempt - 1) * 1000 // 1s, 2s, 4s...
            console.log(`Retrying in ${delay}ms...`)
            await new Promise((resolve) => setTimeout(resolve, delay))
          }
        }
      }

      if (!success) {
        console.error(
          `Failed to upload logs after ${this.config.maxRetries} attempts. Last error:`,
          lastError,
        )
        // Note: Logs remain in local database for next attempt
      }
    } catch (error) {
      console.error('Unexpected error during log upload process:', error)
    } finally {
      this.isUploading = false
    }
  }
}

// Create and export singleton instance
export const logUploadService = new LogUploadService()

// Auto-start the service (you can comment this out if you want manual control)
logUploadService.start()
