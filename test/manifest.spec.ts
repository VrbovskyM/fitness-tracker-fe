import { readFileSync } from 'node:fs'

import { expect, it } from 'vitest'

it.runIf(process.env.TEST_PWA_BUILD === '1')(
  'ships offline workout shortcuts and install icons under the existing app identity',
  () => {
    const manifest = JSON.parse(readFileSync('dist/manifest.webmanifest', 'utf8'))
    expect(manifest).toMatchObject({
      name: 'Track Gainz',
      short_name: 'Track Gainz',
      id: '/',
      start_url: '/',
      scope: '/',
      orientation: 'portrait',
      display: 'standalone',
      related_applications: [{ platform: 'webapp', url: '/manifest.webmanifest', id: '/' }],
      theme_color: '#101828',
      background_color: '#101828',
      lang: 'en',
      description: 'Plan workouts, log sets and review your progress offline.',
      categories: ['fitness', 'health', 'sports'],
      shortcuts: [
        { name: 'Training Plans', url: '/training-plans' },
        { name: 'Exercise Library', url: '/library' },
      ],
    })

    for (const size of [192, 512]) {
      for (const purpose of ['any', 'maskable']) {
        const icon = expect.objectContaining({
          sizes: `${size}x${size}`,
          purpose,
          type: 'image/png',
        })
        expect(manifest.icons).toContainEqual(icon)
      }
    }

    for (const { src, sizes } of manifest.icons) {
      const png = readFileSync(`dist/${src}`)
      expect(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`).toBe(sizes)
    }
  },
)
