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
import { registerSW } from 'virtual:pwa-register'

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

registerSW({
  onRegisteredSW(_swUrl: string, registration: ServiceWorkerRegistration | undefined) {
    if (!registration) return
    registration.addEventListener('updatefound', () => {
      const newWorker = registration.installing
      if (!newWorker) return
      newWorker.addEventListener('statechange', () => {
        if (newWorker.state === 'activated') {
          window.location.reload()
        }
      })
    })
  },
})
