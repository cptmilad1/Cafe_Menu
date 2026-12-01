import { z } from 'zod'

export const categorySchema = z.object({
  name: z.string().trim().min(1, 'Category name is required.').max(100),
  description: z.string().trim().max(500, 'Description is too long.').default(''),
  is_active: z.boolean().default(true),
})

export const productSchema = z.object({
  name: z.string().trim().min(1, 'نام محصول الزامی است.').max(150),
  category_id: z.coerce.number().int().positive('یک دسته‌بندی انتخاب کنید.'),
  description: z.string().trim().max(2000, 'توضیحات بیش از حد طولانی است.').default(''),
  sku: z.string().trim().max(80, 'کد محصول بیش از حد طولانی است.').default(''),
  price: z.coerce.number().finite().nonnegative('قیمت نمی‌تواند منفی باشد.'),
  is_available: z.boolean().default(true),
})

export const orderSchema = z.object({
  order_type: z.enum(['dine_in', 'takeaway', 'delivery']),
  table_id: z.number().int().positive('Table number must be a positive whole number.').optional().nullable(),
  status: z.enum([
    'pending',
    'confirmed',
    'preparing',
    'ready',
    'completed',
    'cancelled',
  ]).default('pending'),
  payment_status: z.enum(['unpaid', 'partial', 'paid', 'refunded']).default('unpaid'),
  subtotal: z.number().nonnegative('Subtotal must be a positive number.').default(0),
  tax: z.number().nonnegative('Tax must be a positive number.').default(0),
  discount: z.number().nonnegative('Discount must be a positive number.').default(0),
  notes: z.string().trim().max(500, 'Notes is too long.').default(''),
})
