import type { Announcement } from '@/types'
import content from './content.html?raw'

const announcement: Announcement = {
  id: 'auto-select-workout-day',
  version: '0.13.1',
  date: '2026-02-28',
  title: "Auto-select Today's Day",
  content,
}

export default announcement
