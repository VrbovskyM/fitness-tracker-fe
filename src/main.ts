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
  immediate: true,
  onRegisteredSW(swUrl, r) {
    console.log('--- PWA DEBUG: Service Worker Registered ---');
    if (r) {
      // Check for updates immediately on load
      console.log('--- PWA DEBUG: Checking for server-side updates... ---');
      r.update();
    }
  },
  onRegisterError(error) {
    console.error('--- PWA DEBUG: Registration failed!', error);
  },
  onNeedRefresh() {
    console.log('--- PWA DEBUG: NEW CONTENT DETECTED! ---');
    console.log('--- PWA DEBUG: autoUpdate is active. Forcing page reload now... ---');
    
    // We give the browser a tiny 100ms breath to finish activation
    setTimeout(() => {
      window.location.reload();
    }, 100);
  },
  onOfflineReady() {
    console.log('--- PWA DEBUG: App is cached and ready for offline use. ---');
  },
});