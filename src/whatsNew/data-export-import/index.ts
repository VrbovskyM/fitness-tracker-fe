import type { Announcement } from '@/types'
import content from './content.html?raw'

const announcement: Announcement = {
  id: 'data-export-import',
  version: '0.15.0',
  date: '2026-03-01',
  title: 'Data Export & Import',
  content,
}

export default announcement
