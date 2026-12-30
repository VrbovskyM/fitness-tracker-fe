import { readFileSync, readdirSync } from 'node:fs'

import { expect, it } from 'vitest'

it.runIf(process.env.TEST_PWA_BUILD === '1')(
  'precaches the production app once without splash images',
  () => {
    const worker = readFileSync('dist/sw.js', 'utf8')
    const entries = worker.match(/precacheAndRoute\(\[(.*?)\]/s)?.[1] ?? ''
    const urls = Array.from(entries.matchAll(/url:"([^"]+)"/g), (match) => match[1])

    expect(new Set(urls).size).toBe(urls.length)
    expect(urls).toContainEqual(expect.stringMatching(/assets\/exercises-data-.*\.js$/))
    expect(readFileSync('dist/index.html', 'utf8')).not.toContain('exercises-data-')
    expect(urls).not.toContainEqual(expect.stringMatching(/apple-splash-.*\.jpg$/))
    expect(urls).toEqual(
      expect.arrayContaining([
        'index.html',
        'manifest.webmanifest',
        'favicon.ico',
        'pwa-icon.svg',
        'apple-icon-180.png',
        'default_img.png',
        'manifest-icon-192.maskable.png',
        'manifest-icon-512.maskable.png',
        ...readdirSync('dist/assets')
          .filter((file) => /\.(css|js)$/.test(file))
          .map((file) => `assets/${file}`),
      ]),
    )
  },
)
