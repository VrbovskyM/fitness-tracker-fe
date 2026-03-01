import type { Announcement } from '@/types'
import { AnnouncementService } from '@/services/AnnouncementService'
import { UserService } from '@/services/UserService'
import { handleAsync } from '@/utils/handleAsync'
import ANNOUNCEMENTS from '@/config/announcements'

export function useAnnouncements() {
  const announcementService = new AnnouncementService()
  const userService = new UserService()

  // ======================
  // REACTIVE STATE
  // ======================
  const unacknowledged = ref<Announcement[]>([])
  const acknowledgedMap = ref<Record<string, boolean>>({})

  // ======================
  // COMPUTED
  // ======================
  const allAnnouncements = computed<Announcement[]>(() => ANNOUNCEMENTS)

  const hasUnacknowledged = computed(() => unacknowledged.value.length > 0)

  // ======================
  // METHODS
  // ======================
  const loadUnacknowledged = async (): Promise<void> => {
    await handleAsync(
      async () => {
        unacknowledged.value = await announcementService.getUnacknowledged()
      },
      { errorMessage: 'Failed to load announcements' },
    )
  }

  const loadAcknowledgedMap = async (): Promise<void> => {
    await handleAsync(
      async () => {
        const user = await userService.getCurrentUser()
        acknowledgedMap.value = user?.announcements ?? {}
      },
      { errorMessage: 'Failed to load announcement history' },
    )
  }

  const acknowledgeAll = async (): Promise<void> => {
    const ids = unacknowledged.value.map((a) => a.id)
    if (!ids.length) return

    await handleAsync(
      async () => {
        await announcementService.acknowledge(ids)
        for (const id of ids) {
          acknowledgedMap.value[id] = true
        }
        unacknowledged.value = []
      },
      { errorMessage: 'Failed to save announcement state' },
    )
  }

  const isAcknowledged = (id: string): boolean => !!acknowledgedMap.value[id]

  return {
    unacknowledged,
    allAnnouncements,
    hasUnacknowledged,
    loadUnacknowledged,
    loadAcknowledgedMap,
    acknowledgeAll,
    isAcknowledged,
  }
}
