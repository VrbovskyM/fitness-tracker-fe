/**
 * Get a unique client identifier
 */
export function getClientId(): string {
  let clientId = localStorage.getItem('client_id')
  if (!clientId) {
    clientId = `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    localStorage.setItem('client_id', clientId)
  }
  return clientId
}

/**
 * Get client version info
 */
export function getClientVersion(): string {
  return import.meta.env.VITE_APP_VERSION || '1.0.0'
}

export function getAppVersion(): string {
  return import.meta.env.VITE_APP_VERSION || 'no-version'
}

export function getAppName(): string {
  return import.meta.env.VITE_APP_NAME || 'Track Gainz'
}

export function normalizeModel(model: object): object {
  return JSON.parse(JSON.stringify(model))
}

export function isIOS(): boolean {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) 
}