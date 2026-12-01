import { create } from 'zustand'
import request from '../../share/shared/request'

export const useOrderStore = create((set, get) => ({
  lines: {},
  placed: null,
  error: '',

  addItem: (product) =>
    set((state) => {
      const current = state.lines[product.id]
      return {
        placed: null,
        error: '',
        lines: {
          ...state.lines,
          [product.id]: { product, quantity: (current?.quantity ?? 0) + 1 },
        },
      }
    }),

  changeQuantity: (productId, delta) =>
    set((state) => {
      const current = state.lines[productId]
      if (!current) return state
      const quantity = current.quantity + delta
      const lines = { ...state.lines }
      if (quantity <= 0) delete lines[productId]
      else lines[productId] = { ...current, quantity }
      return { lines }
    }),

  clear: () => set({ lines: {} }),

  placeOrder: async ({ name, table, tableName }) => {
    const items = Object.values(get().lines)
    if (items.length === 0) return null

    const total = items.reduce((sum, line) => sum + line.product.price * line.quantity, 0)

    set({ error: '' })
    try {
      // 1. Create the order first
      const orderResult = await request('/orders', {
        method: 'POST',
        body: {
          order_type: 'dine_in',
          table_id: Number(table),
          subtotal: total,
          tax: 0,
          discount: 0,
          notes: '',
        },
      })
      const order = orderResult?.data ?? orderResult
      const orderId = order.id
      if (!orderId) throw new Error('Order was not created.')

      // 2. Add each item to the same order
      for (const line of items) {
        await request('/order_items', {
          method: 'POST',
          body: {
            order_id: orderId,
            product_name: line.product.name,
            quantity: line.quantity,
            unit_price: line.product.price,
            notes: '',
            table_id: Number(table),
          },
        })
      }

      const placed = {
        number: orderId ?? Math.floor(100 + Math.random() * 900),
        name: name.trim(),
        table: tableName || Number(table),
        items,
        total,
      }
      set({ placed, lines: {} })
      return placed
    } catch (err) {
      console.error('Failed to place order on server:', err)
      set({ error: err.message || 'Could not send your order. Please try again.' })
      return null
    }
  },

  reset: () => set({ placed: null }),
}))

export const selectItemCount = (state) =>
  Object.values(state.lines).reduce((sum, line) => sum + line.quantity, 0)

export const selectTotal = (state) =>
  Object.values(state.lines).reduce((sum, line) => sum + line.product.price * line.quantity, 0)