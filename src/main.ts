/* eslint-disable @typescript-eslint/no-unused-vars */
import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import App from './App.vue'
import router from './router'
import i18n from './locales'
const app = createApp(App)

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

app.use(pinia)
app.use(router)
app.use(i18n)
app.mount('#app')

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
      }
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
            type: 'classic'
          })
          console.log('Dev SW registered:', registration)
        }
        // For production
        else if (import.meta.env.PROD) {
          const registration = await navigator.serviceWorker.register('/sw.js', {
            scope: '/'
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