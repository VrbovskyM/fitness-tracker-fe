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
import { ServiceContainer } from '@/services/ServiceContainer'
import { useAppInstallStore } from '@/stores/appInstallStore'
import { useWorkoutDraftStore } from '@/stores/workoutDraftStore'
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
useAppInstallStore()

const workoutDrafts = useWorkoutDraftStore()
workoutDrafts.clearExpiredDrafts()
window.addEventListener('focus', workoutDrafts.clearExpiredDrafts)
ServiceContainer.getProgressTrackRepository().onTrackDeleted(workoutDrafts.clearDraft)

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

  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    void navigator.serviceWorker.ready.then(async () => {
      const { startExerciseMedia } = await import('@/services/exerciseMedia')
      startExerciseMedia()
    })
  }
})


registerSW({
  immediate: true,
  onRegisteredSW(swUrl, r) {
    if (r) {
      r.update();
    }
  }
});
