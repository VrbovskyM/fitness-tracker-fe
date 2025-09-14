import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import App from './App.vue'
import router from './router'
import i18n from './locales'
import '@/api/ApiLogs.ts'
import { logger } from './utils/logger'

// Import Vuetify components and directives (styles are in main.css)
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

// Helper function to check if error is related to DexieJS/IndexedDB
function isDexieOrIndexedDBError(error: unknown, message?: string): boolean {
  const errorStr = String(error).toLowerCase()
  const messageStr = (message || '').toLowerCase()
  const stackStr = (error instanceof Error ? error.stack || '' : '').toLowerCase()

  const dexieKeywords = ['dexie', 'indexeddb', 'idbdatabase', 'idbobjectstore', 'idbtransaction']

  return dexieKeywords.some(
    (keyword) =>
      errorStr.includes(keyword) || messageStr.includes(keyword) || stackStr.includes(keyword),
  )
}
const vuetify = createVuetify({
  components: {
    VColorPicker: components.VColorPicker,
  },
  directives,
})
const app = createApp(App)

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)
app.use(pinia)
app.use(vuetify)
app.use(router)
app.use(i18n)
// Vue error handler
app.config.errorHandler = (err: unknown, instance, info: string) => {
  const message = err instanceof Error ? err.message : String(err)

  // Skip DexieJS/IndexedDB errors as they're logged elsewhere
  if (isDexieOrIndexedDBError(err, message)) {
    return
  }

  const stack = err instanceof Error ? err.stack : undefined
  const additionalData = JSON.stringify({
    component: instance?.$?.type?.name || 'Unknown Component',
    info: info,
    timestamp: new Date().toISOString(),
  })

  logger.error(message, stack, additionalData)
}

// Global JavaScript error handler
window.addEventListener('error', (event: ErrorEvent) => {
  const message = event.message

  // Skip DexieJS/IndexedDB errors as they're logged elsewhere
  if (isDexieOrIndexedDBError(event.error, message)) {
    return
  }

  const stack = event.error?.stack
  const additionalData = JSON.stringify({
    filename: event.filename,
    line: event.lineno.toString(),
    column: event.colno.toString(),
    timestamp: new Date().toISOString(),
  })

  logger.error(message, stack, additionalData)
})

// Unhandled promise rejection handler
window.addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
  const message = `Unhandled Promise Rejection: ${event.reason}`

  // Skip DexieJS/IndexedDB errors as they're logged elsewhere
  if (isDexieOrIndexedDBError(event.reason, message)) {
    return
  }

  const stack = event.reason?.stack
  const additionalData = JSON.stringify({
    reason: event.reason?.toString(),
    timestamp: new Date().toISOString(),
  })

  logger.error(message, stack, additionalData)
})

app.mount('#app')

/* 
// PWA Registration - try different approaches based on version
async function registerPWA() {
  try {
    // Try modern import first
    const { registerSW } = await import('virtual:pwa-register')

    const updateSW = registerSW({
      onNeedRefresh() {
        console.log('New content available, click on reload button to update.')
      },
      onOfflineReady() {
        console.log('App ready to work offline')
      },
      onRegistered(r) {
        console.log('SW Registered: ', r)
      },
      onRegisterError(error) {
        console.log('SW registration error', error)
      },
    })

    console.log('PWA registered successfully')
  } catch (error) {
    console.log('Virtual PWA register not available, falling back to manual registration')

    // Fallback to manual registration
    if ('serviceWorker' in navigator) {
      try {
        // For development
        if (import.meta.env.DEV) {
          const registration = await navigator.serviceWorker.register('/dev-sw.js?dev-sw', {
            scope: '/',
            type: 'classic',
          })
          console.log('Dev SW registered:', registration)
        }
        // For production
        else if (import.meta.env.PROD) {
          const registration = await navigator.serviceWorker.register('/sw.js', {
            scope: '/',
          })
          console.log('Prod SW registered:', registration)
        }
      } catch (swError) {
        console.log('Manual SW registration failed:', swError)
      }
    }
  }
}

// Register PWA
registerPWA()
 */
