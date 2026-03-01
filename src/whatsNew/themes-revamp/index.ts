import type { Announcement } from '@/types'
import content from './content.html?raw'

const announcement: Announcement = {
  id: 'themes-revamp',
  version: '0.11.0',
  date: '2026-03-01',
  title: 'New Themes',
  content,
}

export default announcement
