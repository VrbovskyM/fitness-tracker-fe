import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import App from './App.vue'
import router from './router'
import i18n from './locales'
import '@/api/ApiLogs.ts'
import { setupErrorHandlers } from './utils/errorHandlers'
import { startLogCleanup } from './utils/logCleanup'
import { useSettingsStore } from './stores/settingsStore'

// Import Vuetify components and directives (styles are in main.css)
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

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

// Load settings before mounting (theme is applied here)
const settingsStore = useSettingsStore()
settingsStore.loadSettings().then(() => {
  app.use(vuetify)
  app.use(router)
  app.use(i18n)

  // Custom setups
  setupErrorHandlers(app)
  startLogCleanup()

  app.mount('#app')
})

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
