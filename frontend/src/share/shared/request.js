import axios from 'axios'
import { useAuthStore } from '../../auth/store'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
})

let refreshPromise = null

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    const isUnauthorized = error.response?.status === 401
    const requestUrl = originalRequest?.url || ''
    const isAuthRequest = requestUrl.includes('/auth/signin') ||
      requestUrl.includes('/auth/signup') ||
      requestUrl.includes('/auth/refresh-token')

    if (isUnauthorized && originalRequest && !originalRequest._retry && !isAuthRequest) {
      originalRequest._retry = true
      try {
        refreshPromise ||= api.get('/auth/refresh-token')
          .then((response) => {
            const payload = response.data?.data ?? response.data
            useAuthStore.getState().setAuth(payload.user, payload.token)
            return payload.token
          })
          .finally(() => { refreshPromise = null })

        const token = await refreshPromise
        originalRequest.headers.Authorization = `Bearer ${token}`
        return api(originalRequest)
      } catch (refreshError) {
        if (refreshError.response?.status === 401) {
          useAuthStore.getState().logout()
          if (window.location.hash !== '#/login') window.location.hash = '#/login'
        }
        return Promise.reject(refreshError)
      }
    }

    const payload = error.response?.data || {}
    const message = payload.msg || payload.message || 'Something went wrong. Please try again.'
    return Promise.reject(new Error(message))
  }
)

async function request(path, options = {}) {
  const normalizedPath = path.replace(/^\/+/, '')

  const response = await api.request({
    url: normalizedPath,
    method: options?.method || 'POST',
    data: options?.body,
    headers: options?.headers,
    params: options?.params,
  })

  return response.data
}
export default request