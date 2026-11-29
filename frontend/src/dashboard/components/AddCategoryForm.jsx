import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useAdminStore } from '../store/adminStore'
import { categorySchema } from '../utils/validation'
import GlassPanel from '../../share/components/GlassPanel'
import GlassButton from '../../share/components/GlassButton'

export default function AddCategoryForm() {
  const [serverError, setServerError] = useState('')
  const [success, setSuccess] = useState('')
  const addCategory = useAdminStore((state) => state.addCategory)
  const loading = useAdminStore((state) => state.loading)

  const form = useForm({
    defaultValues: { name: '', description: '', is_active: true },
  })

  const onSubmit = async (values) => {
    setServerError('')
    setSuccess('')
    try {
      const parsed = categorySchema.parse(values)
      await addCategory(parsed)
      setSuccess('Category created successfully!')
      form.reset({ name: '', description: '', is_active: true })
    } catch (err) {
      setServerError(err.message || 'Could not create category.')
    }
  }

  return (
    <GlassPanel strong className="w-full max-w-md mx-auto p-6">
      <h3 className="text-lg font-display font-bold mb-4">Add Category</h3>
      {serverError && (
        <p className="mb-3 text-sm text-ember-400">{serverError}</p>
      )}
      {success && (
        <p className="mb-3 text-sm text-caramel-400">{success}</p>
      )}
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold mb-1">Category name</label>
          <input
            {...form.register('name')}
            type="text"
            className="w-full rounded-xl border border-crema-200/50 bg-roast-950/70 px-4 py-2 text-crema-50 focus:outline-none focus:ring-2 focus:ring-caramel-400"
            placeholder="e.g. Coffee"
          />
          {form.formState.errors.name && (
            <p className="mt-1 text-xs text-ember-400">
              {form.formState.errors.name.message}
            </p>
          )}
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Description</label>
          <textarea
            {...form.register('description')}
            rows={3}
            className="w-full rounded-xl border border-crema-200/50 bg-roast-950/70 px-4 py-2 text-crema-50 focus:outline-none focus:ring-2 focus:ring-caramel-400"
            placeholder="Optional description"
          />
        </div>
        <div className="flex items-center gap-3">
          <input
            {...form.register('is_active')}
            type="checkbox"
            className="rounded border-crema-200/50 bg-roast-950 text-caramel-400 focus:ring-caramel-400"
          />
          <label className="text-sm text-crema-50 cursor-pointer">Active</label>
        </div>
        <GlassButton type="submit" disabled={loading}>
          {loading ? 'Creating...' : 'Create Category'}
        </GlassButton>
      </form>
    </GlassPanel>
  )
}
