import axios, { AxiosError, type AxiosResponse } from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
const API_TIMEOUT = Number(import.meta.env.VITE_API_TIMEOUT ?? 10000)

const baseClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor for logging
baseClient.interceptors.request.use(
  (config) => {
    console.log(`${config.method?.toUpperCase()} ${config.baseURL}${config.url}`)
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor for logging
baseClient.interceptors.response.use(
  (response: AxiosResponse) => {
    console.log(`${response.status} ${response.config.url}`)
    return response
  },
  (error: AxiosError) => {
    console.error(`${error.response?.status || 'Network Error'} ${error.config?.url}:`, error.message)
    return Promise.reject(error)
  }
)

// Export the configured client directly
export const httpClient = baseClient

// Helper function to extract data from response
export const extractData = <T>(response: AxiosResponse<T>): T => response.data