import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useAdminStore } from '../store/adminStore'
import { productSchema } from '../utils/validation'
import GlassPanel from '../../share/components/GlassPanel'
import GlassButton from '../../share/components/GlassButton'

const fieldClass = 'min-h-11 w-full rounded-lg border border-crema-200/30 bg-roast-950/75 px-3 text-sm text-crema-50 placeholder:text-crema-200/45'

export default function AddProductForm() {
  const [serverError, setServerError] = useState('')
  const [success, setSuccess] = useState('')
  const categories = useAdminStore((state) => state.categories)
  const loading = useAdminStore((state) => state.loading)
  const fetchCategories = useAdminStore((state) => state.fetchCategories)
  const addProduct = useAdminStore((state) => state.addProduct)

  const form = useForm({
    defaultValues: { name: '', category_id: '', description: '', sku: '', price: '', is_available: true },
  })

  useEffect(() => {
    if (categories.length === 0) fetchCategories()
  }, [categories.length, fetchCategories])

  const onSubmit = async (values) => {
    setServerError('')
    setSuccess('')
    try {
      const parsed = productSchema.parse(values)
      await addProduct({
        ...parsed,
        sku: parsed.sku || null,
      })
      setSuccess('محصول با موفقیت اضافه شد.')
      form.reset({ name: '', category_id: '', description: '', sku: '', price: '', is_available: true })
    } catch (err) {
      setServerError(err.issues?.[0]?.message || err.message || 'افزودن محصول انجام نشد.')
    }
  }

  return (
    <GlassPanel as="section" strong className="w-full p-5 sm:p-6">
      <div className="mb-5">
        <p className="text-xs font-semibold text-caramel-400">منو</p>
        <h4 className="mt-1 font-display text-xl font-bold">محصول جدید</h4>
      </div>
      {serverError && <p role="alert" className="mb-4 text-sm text-ember-400">{serverError}</p>}
      {success && <p role="status" className="mb-4 text-sm text-caramel-400">{success}</p>}
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">
          نام محصول
          <input {...form.register('name')} className={fieldClass} placeholder="مثلاً لاته" />
          {form.formState.errors.name && <span className="text-xs text-ember-400">{form.formState.errors.name.message}</span>}
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          دسته‌بندی
          <select {...form.register('category_id')} className={fieldClass}>
            <option value="">انتخاب دسته‌بندی</option>
            {categories.filter((category) => category.is_active !== false).map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
          {form.formState.errors.category_id && <span className="text-xs text-ember-400">{form.formState.errors.category_id.message}</span>}
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          قیمت (دلار)
          <input {...form.register('price')} type="number" min="0" step="0.01" required className={fieldClass} placeholder="0.00" />
          {form.formState.errors.price && <span className="text-xs text-ember-400">{form.formState.errors.price.message}</span>}
        </label>
        <label className="grid gap-1.5 text-sm font-semibold sm:col-span-2">
          توضیحات
          <textarea {...form.register('description')} rows={3} className={`${fieldClass} py-3`} placeholder="توضیح کوتاه برای نمایش در منو" />
          {form.formState.errors.description && <span className="text-xs text-ember-400">{form.formState.errors.description.message}</span>}
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          کد محصول (اختیاری)
          <input {...form.register('sku')} className={fieldClass} placeholder="SKU" />
        </label>
        <label className="flex min-h-11 items-center gap-3 self-end text-sm font-semibold">
          <input {...form.register('is_available')} type="checkbox" className="h-4 w-4 accent-caramel-400" />
          قابل سفارش در منو
        </label>
        <div className="sm:col-span-2">
          <GlassButton type="submit" disabled={loading || categories.length === 0} className="w-full sm:w-auto">
            {loading ? 'در حال ثبت...' : categories.length === 0 ? 'ابتدا دسته‌بندی بسازید' : 'افزودن محصول'}
          </GlassButton>
        </div>
      </form>
    </GlassPanel>
  )
}