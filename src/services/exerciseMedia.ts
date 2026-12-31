// ======================
// TYPES & INTERFACES
// ======================
interface IMediaFile {
  name: string
  revision: string
}

const revisionHeader = 'X-Exercise-Revision'
const base = import.meta.env.BASE_URL

// ======================
// METHODS
// ======================
async function saveImage(cache: Cache, url: string, revision: string): Promise<void> {
  const key = new Request(url, { headers: { [revisionHeader]: revision } })
  const response = await fetch(url, {
    integrity: 'sha256-' + revision,
    cache: 'no-cache',
    priority: 'low',
    signal: AbortSignal.timeout?.(30000),
  })
  if (!response.ok || response.headers.get('Content-Type') !== 'image/webp') {
    throw new Error('Invalid exercise image')
  }
  await cache.put(key, response)
}

export async function syncExerciseMedia(cache: Cache, files: IMediaFile[]): Promise<void> {
  const keys = await cache.keys()
  const revisions = new Map(keys.map((key) => [key.url, key.headers.get(revisionHeader)]))
  const directory = new URL(base + 'media/', location.origin)
  const queue = files.values()
  let full = false

  async function download(): Promise<void> {
    for (const file of queue) {
      if (full || !navigator.onLine) return
      const url = new URL(encodeURIComponent(file.name), directory).href
      if (revisions.get(url) === file.revision) continue
      try {
        await saveImage(cache, url, file.revision)
      } catch (error) {
        if (error instanceof DOMException && error.name === 'QuotaExceededError') full = true
      }
    }
  }

  await Promise.all(Array.from({ length: 4 }, download))
}

export function startExerciseMedia(): void {
  let running = false
  async function resume(): Promise<void> {
    if (running) return
    running = true
    try {
      const index = await fetch(base + 'exercise-media.json')
      if (!index.ok) throw new Error('Exercise image index unavailable')
      await syncExerciseMedia(await caches.open('exercise-media-v1'), await index.json())
    } catch (error) {
      const { logger } = await import('@/utils/logger')
      void logger.warn('Exercise image download unavailable', String(error))
    } finally {
      running = false
    }
  }

  window.addEventListener('online', resume)
  navigator.serviceWorker.addEventListener('controllerchange', resume)
  if ('requestIdleCallback' in window) window.requestIdleCallback(resume, { timeout: 3000 })
  else setTimeout(resume, 0)
}
