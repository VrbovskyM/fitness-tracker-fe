import { afterEach, expect, it, vi } from 'vitest'

import { startExerciseMedia, syncExerciseMedia } from '@/services/exerciseMedia'

vi.mock('@/utils/logger', () => ({ logger: { warn: vi.fn() } }))

const files = Array.from({ length: 12 }, (_, i) => ({
  name: i + '.webp',
  revision: 'v1',
}))

function createCache(): Cache {
  const keys = new Map<string, Request>()
  return {
    keys: async () => [...keys.values()],
    put: vi.fn(async (key: Request) => {
      keys.set(key.url, key)
    }),
  } as unknown as Cache
}

function image(): Response {
  return new Response('image', { headers: { 'Content-Type': 'image/webp' } })
}

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

it('continues past failed images and retries only missing files on reconnect', async () => {
  vi.useFakeTimers()
  const cache = createCache()
  const worker = new EventTarget()
  vi.stubGlobal('navigator', { serviceWorker: worker, onLine: true })
  vi.stubGlobal('caches', { open: async () => cache })
  vi.stubGlobal('requestIdleCallback', (callback: () => void) => callback())
  const fetchImage = vi.fn(image)
  for (let i = 0; i < 10; i++) fetchImage.mockReturnValueOnce(new Response('bad'))
  vi.stubGlobal('fetch', (url: string) =>
    url.endsWith('.json') ? Response.json(files) : fetchImage(),
  )
  const listener = vi.spyOn(window, 'addEventListener')
  startExerciseMedia()
  const resume = listener.mock.calls.find(([event]) => event === 'online')![1]
  try {
    worker.dispatchEvent(new Event('controllerchange'))
    await vi.advanceTimersByTimeAsync(3600000)
    expect(fetchImage).toHaveBeenCalledTimes(12)
    expect(await cache.keys()).toHaveLength(2)
    window.dispatchEvent(new Event('online'))
    await vi.advanceTimersByTimeAsync(0)
    expect(fetchImage).toHaveBeenCalledTimes(22)
    expect(await cache.keys()).toHaveLength(files.length)
  } finally {
    window.removeEventListener('online', resume)
  }
})

it('limits concurrency and downloads only missing or changed images across releases', async () => {
  const cache = createCache()
  let active = 0
  let peak = 0
  const fetchImage = vi.fn(async () => {
    peak = Math.max(peak, ++active)
    await new Promise((resolve) => setTimeout(resolve, 1))
    active--
    return image()
  })
  vi.stubGlobal('fetch', fetchImage)
  await syncExerciseMedia(cache, files)
  expect(peak).toBe(4)
  expect(await cache.keys()).toHaveLength(12)
  fetchImage.mockClear()
  await syncExerciseMedia(cache, files)
  expect(fetchImage).not.toHaveBeenCalled()
  await syncExerciseMedia(cache, [
    ...files.slice(1),
    { name: '0.webp', revision: 'v2' },
    { name: 'new-exercise.webp', revision: 'new' },
  ])
  expect(fetchImage).toHaveBeenCalledTimes(2)
  expect(fetchImage).toHaveBeenCalledWith(
    expect.stringContaining('/media/0.webp'),
    expect.objectContaining({ integrity: 'sha256-v2' }),
  )
  expect(await cache.keys()).toHaveLength(13)
})

it('resumes after disconnect and retries invalid responses without caching HTML', async () => {
  const cache = createCache()
  const fetchImage = vi.fn(image).mockReturnValueOnce(new Response('<html>'))
  vi.stubGlobal('fetch', fetchImage)
  await syncExerciseMedia(cache, files)
  expect(await cache.keys()).toHaveLength(11)
  const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
  await syncExerciseMedia(cache, files)
  expect(fetchImage).toHaveBeenCalledTimes(12)
  online.mockReturnValue(true)
  await syncExerciseMedia(cache, files)
  expect(fetchImage).toHaveBeenCalledTimes(13)
  expect(await cache.keys()).toHaveLength(12)
})

it('stops issuing requests when Cache Storage is full', async () => {
  const cache = createCache()
  vi.mocked(cache.put).mockRejectedValue(new DOMException('Full', 'QuotaExceededError'))
  const fetchImage = vi.fn(image)
  vi.stubGlobal('fetch', fetchImage)
  await syncExerciseMedia(cache, files)
  expect(fetchImage).toHaveBeenCalledTimes(4)
  expect(await cache.keys()).toHaveLength(0)
})
