import type { Announcement } from '@/types'
import { AnnouncementService } from '@/services/AnnouncementService'
import { handleAsync } from '@/utils/handleAsync'

export function useAnnouncements() {
  const announcementService = new AnnouncementService()

  // ======================
  // REACTIVE STATE
  // ======================
  const unacknowledged = ref<Announcement[]>([])

  // ======================
  // COMPUTED
  // ======================
  const hasUnacknowledged = computed(() => unacknowledged.value.length > 0)

  // ======================
  // METHODS
  // ======================
  const isWithinPastMonth = (date: string): boolean => {
    const oneMonthAgo = new Date()
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1)
    return new Date(date) >= oneMonthAgo
  }

  const loadUnacknowledged = async (): Promise<void> => {
    await handleAsync(
      async () => {
        const all = await announcementService.getUnacknowledged()
        const recent = all.filter((a) => isWithinPastMonth(a.date))
        const stale = all.filter((a) => !isWithinPastMonth(a.date))

        unacknowledged.value = recent

        if (stale.length) {
          await announcementService.acknowledge(stale.map((a) => a.id))
        }
      },
      { errorMessage: 'Failed to load announcements' },
    )
  }

  const acknowledgeAll = async (): Promise<void> => {
    const ids = unacknowledged.value.map((a) => a.id)
    if (!ids.length) return

    await handleAsync(
      async () => {
        await announcementService.acknowledge(ids)
        unacknowledged.value = []
      },
      { errorMessage: 'Failed to save announcement state' },
    )
  }

  return {
    unacknowledged,
    hasUnacknowledged,
    loadUnacknowledged,
    acknowledgeAll,
  }
}
