import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
  withCredentials: true,
})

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
    const isRefreshRequest = originalRequest?.url?.includes('/auth/refresh')

    if (isUnauthorized && originalRequest && !originalRequest._retry && !isRefreshRequest) {
      originalRequest._retry = true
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