/* eslint-disable @typescript-eslint/no-unused-vars */
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import vueDevTools from 'vite-plugin-vue-devtools'
import { VitePWA } from 'vite-plugin-pwa'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'

// Read version from VERSION file
function getVersion() {
  try {
    const versionFile = resolve('./VERSION')
    return readFileSync(versionFile, 'utf8').trim()
  } catch (error) {
    return 'error-reading-version'
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    {
      name: 'exercise-media-index',
      apply: 'build',
      generateBundle() {
        const files = readdirSync('public/media')
          .filter((name) => name.endsWith('.webp'))
          .sort()
          .map((name) => {
            const data = readFileSync(resolve('public/media', name))
            const revision = createHash('sha256').update(data).digest('base64')
            return { name, revision }
          })
        this.emitFile({
          type: 'asset',
          fileName: 'exercise-media.json',
          source: JSON.stringify(files),
        })
      },
    },
    {
      name: 'timing',
      buildStart() {
        console.time('Build started')
      },
      buildEnd() {
        console.timeEnd('Build started')
      },
    },
    vue(),
    tailwindcss(),
    vueDevTools(), // Vue DevTools plugin
    VitePWA({
      registerType: 'autoUpdate',
      includeManifestIcons: false,
      manifest: {
        name: 'Track Gainz',
        short_name: 'Track Gainz',
        description: 'Plan workouts, log sets and review your progress offline.',
        categories: ['fitness', 'health', 'sports'],
        shortcuts: [
          { name: 'Training Plans', url: '/training-plans' },
          { name: 'Exercise Library', url: '/library' },
        ],
        theme_color: '#101828',
        background_color: '#101828',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        id: '/',
        display: 'standalone',
        related_applications: [{ platform: 'webapp', url: '/manifest.webmanifest', id: '/' }],
        icons: [
          {
            src: 'manifest-icon-192.maskable.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'manifest-icon-192.maskable.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: 'manifest-icon-512.maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'manifest-icon-512.maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      devOptions: {
        enabled: true,
      },
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        navigateFallbackDenylist: [/^\/sw.js$/],
        globPatterns: ['**/*.{js,css,html,ico,png,svg}', 'exercise-media.json'],
        runtimeCaching: [
          {
            urlPattern: ({ request, url, sameOrigin }) =>
              sameOrigin &&
              request.destination === 'image' &&
              url.pathname.startsWith('/media/') &&
              url.pathname.endsWith('.webp'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'exercise-media-v1',
              cacheableResponse: { statuses: [200], headers: { 'Content-Type': 'image/webp' } },
            },
          },
          {
            urlPattern: ({ request }) => request.destination === 'image',
            handler: 'CacheFirst',
            options: {
              cacheName: 'images',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 24 * 60 * 60, // 60 days
              },
            },
          },
        ],
      },
    }),
    Components({
      dts: true, // enabled by default if `typescript is installed
    }),
    AutoImport({
      // Enable TypeScript .d.ts generation
      dts: true, // or './auto-imports.d.ts'

      // Auto-import Vue, Vue Router, and vue-i18n
      imports: [
        'vue',
        'vue-router',
        {
          'vue-i18n': ['useI18n'],
        },
      ],

      // Include Vue files for transformation
      include: [
        /\.[tj]sx?$/, // .ts, .tsx, .js, .jsx
        /\.vue$/, // .vue
        /\.vue\?vue/, // .vue
      ],

      // Auto import your composables
      dirs: ['./src/composables/**'],

      // Enable for Vite optimization
      viteOptimizeDeps: true,

      // Generate ESLint config (recommended)
      eslintrc: {
        enabled: true,
        filepath: './.eslintrc-auto-import.json',
        globalsPropValue: true,
      },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'exercises-data': ['./src/db/data/exercises.json'],
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(getVersion()),
  },
})
