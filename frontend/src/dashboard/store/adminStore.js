import { create } from 'zustand'
import request from '../../share/shared/request'

export const useAdminStore = create((set) => ({
  categories: [],
  products: [],
  loading: false,
  error: '',

  fetchCategories: async () => {
    set({ loading: true, error: '' })
    try {
      const res = await request('/categories', { method: 'GET' })
      const list = res?.data ?? res
      set({ categories: Array.isArray(list) ? list : [], loading: false })
    } catch (err) {
      set({ error: err.message || 'Could not load categories', loading: false })
    }
  },

  addCategory: async (payload) => {
    set({ loading: true, error: '' })
    try {
      const res = await request('/categories', { method: 'POST', body: payload })
      const created = res?.data ?? res
      set((state) => ({
        categories: [...state.categories, created],
        loading: false,
      }))
      return created
    } catch (err) {
      set({ error: err.message || 'Could not create category', loading: false })
      throw err
    }
  },

  addProduct: async (payload) => {
    set({ loading: true, error: '' })
    try {
      const res = await request('/products', { method: 'POST', body: payload })
      const created = res?.data ?? res
      set((state) => ({ products: [...state.products, created], loading: false }))
      return created
    } catch (err) {
      set({ error: err.message || 'Could not create product', loading: false })
      throw err
    }
  },
}))
