import type { Announcement } from '@/types'

interface AnnouncementModule {
  default: Announcement
}

const modules = import.meta.glob<AnnouncementModule>('../../whatsNew/*/index.ts', { eager: true })

const ANNOUNCEMENTS: Announcement[] = Object.values(modules)
  .map((m) => m.default)
  .filter((a): a is Announcement => !!a?.id)
  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

export default ANNOUNCEMENTS
