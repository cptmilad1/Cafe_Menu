import { create } from 'zustand'

const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user')) || null
  } catch {
    return null
  }
}

const token = localStorage.getItem('token') || null

export const useAuthStore = create((set) => ({
  user: token ? readUser() : null,
  token,
  isAuthenticated: !!token,

  setAuth: (user, token) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
    set({ user, token, isAuthenticated: true })
  },

  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    set({ user: null, token: null, isAuthenticated: false })
  },

  clearUser: () => set({ user: null }),
}))
