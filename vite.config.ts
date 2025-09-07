/* eslint-disable @typescript-eslint/no-unused-vars */
import { fileURLToPath, URL } from 'node:url'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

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
      includeAssets: [
        'favicon.ico',
        'apple-icon-180.png',
        'manifest-icon-192.maskable.png',
        'manifest-icon-512.maskable.png',
        'apple-splash-*.jpg',
      ],
      manifest: {
        name: 'Track Gainz',
        short_name: 'Track Gainz',
        description: 'A fitness tracker application',
        theme_color: '#111827',
        background_color: '#ffffff',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        id: '/',
        display: 'standalone',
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
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        runtimeCaching: [
          {
            urlPattern: ({ request }) =>
              request.destination === 'style' ||
              request.destination === 'script' ||
              request.destination === 'worker',
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'static-resources',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 30 * 24 * 60 * 60, // 30 days
              },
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
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(getVersion()),
  },
})
