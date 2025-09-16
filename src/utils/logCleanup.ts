import { db } from '@/db/dexie'

/**
 * Delete logs older than 7 days
 */
export async function cleanupOldLogs(): Promise<number> {
  try {
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const oldLogs = await db.logs.where('timestamp').below(sevenDaysAgo.toISOString()).toArray()

    if (oldLogs.length > 0) {
      await db.logs.bulkDelete(oldLogs.map((log) => log.id!))
      console.log(`Cleaned up ${oldLogs.length} old logs`)
    }

    return oldLogs.length
  } catch (error) {
    console.error('Failed to cleanup old logs:', error)
    return 0
  }
}

/**
 * Start automatic log cleanup every 24 hours
 */
export function startLogCleanup(): () => void {
  // Run cleanup immediately on startup
  cleanupOldLogs()

  // Set up interval to run every 24 hours
  const intervalId = setInterval(
    () => {
      cleanupOldLogs()
    },
    24 * 60 * 60 * 1000,
  ) // 24 hours in milliseconds

  // Return cleanup function to stop the interval
  return () => clearInterval(intervalId)
}
