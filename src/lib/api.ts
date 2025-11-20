import axios from 'axios'

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'https://multi-user-e-commerce-platform.onrender.com'

export const AUTH_STORAGE_KEY = 'ecomm_auth_state'

export interface StoredAuthState {
  user?: unknown
  tokens?: {
    access_token: string
    refresh_token: string
  }
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    if (raw) {
      try {
        const parsed: StoredAuthState = JSON.parse(raw)
        const access = parsed.tokens?.access_token
        if (access) {
          if (!config.headers) {
            config.headers = {} as any;
          }
          if (typeof (config.headers as any).set === 'function') {
            config.headers.set('Authorization', `Bearer ${access}`)
          } else {
            (config.headers as Record<string, string>)['Authorization'] = `Bearer ${access}`
          }
        }
      } catch {
        console.error('Error parsing stored auth state')
      }
    }
  }
  return config
})

export default api

