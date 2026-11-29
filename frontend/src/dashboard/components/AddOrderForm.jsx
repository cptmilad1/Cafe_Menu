import { useState } from 'react'
import { useForm } from 'react-hook-form'
import request from '../../share/shared/request'
import { orderSchema } from '../utils/validation'
import GlassPanel from '../../share/components/GlassPanel'
import GlassButton from '../../share/components/GlassButton'

export default function AddOrderForm() {
  const [serverError, setServerError] = useState('')
  const [success, setSuccess] = useState('')

  const form = useForm({
    defaultValues: {
      order_type: 'dine_in',
      table_id: '',
      status: 'pending',
      payment_status: 'unpaid',
      subtotal: 0,
      tax: 0,
      discount: 0,
      notes: '',
    },
  })

  const onSubmit = async (values) => {
    setServerError('')
    setSuccess('')
    try {
      const payload = {
        order_type: values.order_type,
        table_id:
          values.table_id === '' || values.table_id == null
            ? null
            : Number(values.table_id),
        status: values.status,
        payment_status: values.payment_status,
        subtotal: Number(values.subtotal || 0),
        tax: Number(values.tax || 0),
        discount: Number(values.discount || 0),
        notes: values.notes,
      }
      const parsed = orderSchema.parse(payload)
      const res = await request('/orders', { method: 'POST', body: parsed })
      const created = res?.data ?? res
      setSuccess('Order created successfully!')
      form.reset({
        order_type: 'dine_in',
        table_id: '',
        status: 'pending',
        payment_status: 'unpaid',
        subtotal: 0,
        tax: 0,
        discount: 0,
        notes: '',
      })
      return created
    } catch (err) {
      setServerError(err.message || 'Could not create order.')
    }
  }

  return (
    <GlassPanel strong className="w-full max-w-md mx-auto p-6">
      <h3 className="text-lg font-display font-bold mb-4">Add Order</h3>
      {serverError && (
        <p className="mb-3 text-sm text-ember-400">{serverError}</p>
      )}
      {success && (
        <p className="mb-3 text-sm text-caramel-400">{success}</p>
      )}
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 sm:grid sm:grid-cols-2 sm:gap-4">
        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold mb-1">Order type</label>
          <select
            {...form.register('order_type')}
            className="w-full rounded-xl border border-crema-200/50 bg-roast-950/70 px-4 py-2 text-crema-50 focus:outline-none focus:ring-2 focus:ring-caramel-400"
          >
            <option value="dine_in">Dine in</option>
            <option value="takeaway">Takeaway</option>
            <option value="delivery">Delivery</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold mb-1">Table number</label>
          <input
            {...form.register('table_id')}
            type="number"
            min="1"
            className="w-full rounded-xl border border-crema-200/50 bg-roast-950/70 px-4 py-2 text-crema-50 focus:outline-none focus:ring-2 focus:ring-caramel-400"
            placeholder="e.g. 5"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold mb-1">Status</label>
          <select
            {...form.register('status')}
            className="w-full rounded-xl border border-crema-200/50 bg-roast-950/70 px-4 py-2 text-crema-50 focus:outline-none focus:ring-2 focus:ring-caramel-400"
          >
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="preparing">Preparing</option>
            <option value="ready">Ready</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold mb-1">Payment status</label>
          <select
            {...form.register('payment_status')}
            className="w-full rounded-xl border border-crema-200/50 bg-roast-950/70 px-4 py-2 text-crema-50 focus:outline-none focus:ring-2 focus:ring-caramel-400"
          >
            <option value="unpaid">Unpaid</option>
            <option value="partial">Partial</option>
            <option value="paid">Paid</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold mb-1">Subtotal</label>
          <input
            {...form.register('subtotal')}
            type="number"
            step="0.01"
            min="0"
            className="w-full rounded-xl border border-crema-200/50 bg-roast-950/70 px-4 py-2 text-crema-50 focus:outline-none focus:ring-2 focus:ring-caramel-400"
            placeholder="0.00"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold mb-1">Tax</label>
          <input
            {...form.register('tax')}
            type="number"
            step="0.01"
            min="0"
            className="w-full rounded-xl border border-crema-200/50 bg-roast-950/70 px-4 py-2 text-crema-50 focus:outline-none focus:ring-2 focus:ring-caramel-400"
            placeholder="0.00"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold mb-1">Discount</label>
          <input
            {...form.register('discount')}
            type="number"
            step="0.01"
            min="0"
            className="w-full rounded-xl border border-crema-200/50 bg-roast-950/70 px-4 py-2 text-crema-50 focus:outline-none focus:ring-2 focus:ring-caramel-400"
            placeholder="0.00"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold mb-1">Notes</label>
          <textarea
            {...form.register('notes')}
            rows={2}
            className="w-full rounded-xl border border-crema-200/50 bg-roast-950/70 px-4 py-2 text-crema-50 focus:outline-none focus:ring-2 focus:ring-caramel-400"
            placeholder="Optional notes"
          />
        </div>
        <div className="sm:col-span-2 flex items-end">
          <GlassButton type="submit" className="w-full">
            Create Order
          </GlassButton>
        </div>
      </form>
    </GlassPanel>
  )
}
