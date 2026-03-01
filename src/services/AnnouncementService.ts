import type { Announcement } from '@/types'
import { UserService } from './UserService'
import ANNOUNCEMENTS from '@/config/announcements'

export class AnnouncementService {
  private userService = new UserService()

  async getUnacknowledged(): Promise<Announcement[]> {
    const user = await this.userService.getCurrentUser()
    if (!user) return []

    const seen = user.announcements ?? {}
    return ANNOUNCEMENTS.filter((a) => !seen[a.id])
  }

  async acknowledge(ids: string[]): Promise<void> {
    const user = await this.userService.getCurrentUser()
    if (!user) return

    const updated = { ...(user.announcements ?? {}) }
    for (const id of ids) {
      updated[id] = true
    }

    await this.userService.updateAnnouncements(user.id, updated)
  }
}
