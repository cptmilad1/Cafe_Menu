import { useState } from 'react'
import { useForm } from 'react-hook-form'
import GlassPanel from '../../share/components/GlassPanel'
import GlassButton from '../../share/components/GlassButton'
import request from '../../share/shared/request'

const fieldClass = 'min-h-11 w-full rounded-lg border border-crema-200/30 bg-roast-950/75 px-3 text-sm text-crema-50'

export default function AddTableForm() {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ error: '', success: '' })
  const form = useForm({ defaultValues: { name: '', capacity: 2 } })

  const onSubmit = async ({ name, capacity }) => {
    setLoading(true)
    setMessage({ error: '', success: '' })
    try {
      await request('/tables', {
        method: 'POST',
        body: { name: name.trim(), capacity: Number(capacity), status: 'available' },
      })
      setMessage({ error: '', success: 'میز با وضعیت آزاد ثبت شد.' })
      form.reset({ name: '', capacity: 2 })
    } catch (error) {
      setMessage({ error: error.message || 'ثبت میز انجام نشد.', success: '' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <GlassPanel as="section" strong className="p-5 sm:p-6">
      <div className="mb-4">
        <p className="text-xs font-semibold text-caramel-400">سالن</p>
        <h4 className="mt-1 font-display text-xl font-bold">افزودن میز</h4>
      </div>
      {message.error && <p role="alert" className="mb-3 text-sm text-ember-400">{message.error}</p>}
      {message.success && <p role="status" className="mb-3 text-sm text-caramel-400">{message.success}</p>}
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-[1fr_8rem_auto] sm:items-end">
        <label className="grid gap-1.5 text-sm font-semibold">
          نام یا شماره میز
          <input
            {...form.register('name', { required: 'نام میز الزامی است.' })}
            className={fieldClass}
            placeholder="مثلاً میز ۱"
          />
          {form.formState.errors.name && <span className="text-xs text-ember-400">{form.formState.errors.name.message}</span>}
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          ظرفیت
          <input
            {...form.register('capacity', { required: true, valueAsNumber: true, min: 1, max: 32767 })}
            type="number"
            min="1"
            max="32767"
            className={fieldClass}
          />
        </label>
        <GlassButton type="submit" disabled={loading}>
          {loading ? 'در حال ثبت...' : 'ثبت میز'}
        </GlassButton>
      </form>
    </GlassPanel>
  )
}