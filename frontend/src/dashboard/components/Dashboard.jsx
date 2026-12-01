import { useEffect, useMemo, useState } from 'react'
import { useAuthStore } from '../../auth/store'
import request from '../../share/shared/request'
import GlassPanel from '../../share/components/GlassPanel'
import GlassButton from '../../share/components/GlassButton'
import SectionShell from '../../share/components/SectionShell'
import { formatPrice } from '../../share/utils/formatPrice'
import AddCategoryForm from './AddCategoryForm'
import AddProductForm from './AddProductForm'
import AddTableForm from './AddTableForm'

const ALLOWED_ROLES = ['admin', 'manager', 'cashier']
const ORDER_STATUS_LABELS = {
  pending: 'در انتظار',
  confirmed: 'تأییدشده',
  preparing: 'در حال آماده‌سازی',
  ready: 'آماده',
  completed: 'تکمیل‌شده',
  cancelled: 'لغوشده',
}

const localDateKey = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const getDateKey = (value) => {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : localDateKey(date)
}

const getOrderTotal = (order) => {
  const savedTotal = Number(order.total)
  if (Number.isFinite(savedTotal) && savedTotal > 0) return savedTotal
  return Math.max(
    0,
    Number(order.subtotal || 0) + Number(order.tax || 0) - Number(order.discount || 0),
  )
}

const unwrapList = (response) => {
  const data = response?.data ?? response
  return Array.isArray(data) ? data : []
}

function getRange(period, customFrom, customTo) {
  const today = new Date()
  const todayKey = localDateKey(today)

  if (period === 'custom') return { from: customFrom, to: customTo }
  if (period === 'today') return { from: todayKey, to: todayKey }
  if (period === 'yesterday') {
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    const key = localDateKey(yesterday)
    return { from: key, to: key }
  }
  if (period === 'month') {
    return { from: localDateKey(new Date(today.getFullYear(), today.getMonth(), 1)), to: todayKey }
  }

  const weekStart = new Date(today)
  weekStart.setDate(weekStart.getDate() - 6)
  return { from: localDateKey(weekStart), to: todayKey }
}

export default function Dashboard() {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const [orders, setOrders] = useState([])
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [period, setPeriod] = useState('today')
  const [customFrom, setCustomFrom] = useState(localDateKey(new Date()))
  const [customTo, setCustomTo] = useState(localDateKey(new Date()))
  const [reloadKey, setReloadKey] = useState(0)

  const allowed = Boolean(user && ALLOWED_ROLES.includes(user.role))
  const isAdmin = Boolean(user && user.role === 'admin')
  const range = useMemo(
    () => getRange(period, customFrom, customTo),
    [period, customFrom, customTo],
  )
  const invalidRange = !range.from || !range.to || range.from > range.to

  useEffect(() => {
    if (!allowed) return
    let active = true
    const loadDashboard = async () => {
      setLoading(true)
      setError('')
      try {
        const [ordersRes, paymentsRes] = await Promise.all([
          request('/orders', { method: 'GET' }),
          request('/payments', { method: 'GET' }),
        ])
        if (active) {
          setOrders(unwrapList(ordersRes))
          setPayments(unwrapList(paymentsRes))
        }
      } catch (err) {
        if (active) setError(err.message || 'دریافت اطلاعات مالی ناموفق بود.')
      } finally {
        if (active) setLoading(false)
      }
    }
    loadDashboard()
    return () => { active = false }
  }, [allowed, reloadKey])

  const report = useMemo(() => {
    if (invalidRange) return { periodOrders: [], sales: 0, income: 0, cashIncome: 0, debt: 0 }

    const paymentsByOrder = new Map()
    const paymentsInRange = payments.filter((payment) => {
      const key = getDateKey(payment.paid_at || payment.created_at)
      return key >= range.from && key <= range.to
    })

    for (const payment of payments) {
      const id = String(payment.order_id)
      const current = paymentsByOrder.get(id) || { paid: 0, refunded: 0, count: 0 }
      if (payment.status === 'paid') current.paid += Number(payment.amount || 0)
      if (payment.status === 'refunded') current.refunded += Number(payment.amount || 0)
      current.count += 1
      paymentsByOrder.set(id, current)
    }

    const periodOrders = orders
      .filter((order) => {
        const key = getDateKey(order.created_at)
        return key >= range.from && key <= range.to
      })
      .sort((first, second) => new Date(second.created_at) - new Date(first.created_at))

    let sales = 0
    let debt = 0
    for (const order of periodOrders) {
      if (order.status === 'cancelled' || order.payment_status === 'refunded') continue
      const total = getOrderTotal(order)
      sales += total

      const paymentSummary = paymentsByOrder.get(String(order.id))
      const legacyPaid = !paymentSummary?.count && order.payment_status === 'paid' ? total : 0
      const netPaid = (paymentSummary?.paid || 0) - (paymentSummary?.refunded || 0) + legacyPaid
      debt += Math.max(0, total - Math.max(0, Math.min(total, netPaid)))
    }

    let income = paymentsInRange.reduce((sum, payment) => {
      if (payment.status === 'paid') return sum + Number(payment.amount || 0)
      if (payment.status === 'refunded') return sum - Number(payment.amount || 0)
      return sum
    }, 0)
    const cashIncome = paymentsInRange.reduce((sum, payment) => {
      if (payment.method !== 'cash') return sum
      if (payment.status === 'paid') return sum + Number(payment.amount || 0)
      if (payment.status === 'refunded') return sum - Number(payment.amount || 0)
      return sum
    }, 0)
    for (const order of periodOrders) {
      const paymentSummary = paymentsByOrder.get(String(order.id))
      if (
        order.status !== 'cancelled' &&
        order.payment_status === 'paid' &&
        !paymentSummary?.count
      ) {
        income += getOrderTotal(order)
      }
    }

    return {
      periodOrders: periodOrders.filter((order) => order.status !== 'cancelled'),
      sales,
      income,
      cashIncome,
      debt,
    }
  }, [orders, payments, range, invalidRange])

  if (!allowed) {
    return <SectionShell id="dashboard" eyebrow="مدیریت کافه" title="دسترسی محدود است">
      <GlassPanel strong className="mx-auto w-full max-w-md p-8 text-center">
        <p className="mb-6 text-crema-200">برای مشاهده داشبورد باید با حساب مدیریتی وارد شوید.</p>
        <GlassButton variant="ghost" onClick={logout}>خروج از حساب</GlassButton>
      </GlassPanel>
    </SectionShell>
  }

  return (
    <SectionShell
      id="dashboard"
      eyebrow="مدیریت کافه"
      title={`سلام، ${user.full_name || user.email}`}
      className="max-w-7xl py-10 sm:py-14"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-crema-200">گزارش مالی و سفارش‌ها</p>
          <p className="mt-1 text-xs text-crema-200/75">
            {invalidRange ? 'بازه انتخاب‌شده معتبر نیست' : `از ${range.from} تا ${range.to}`}
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="grid gap-1 text-xs font-semibold text-crema-200">
            بازه گزارش
            <select
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
              className="min-h-11 min-w-44 rounded-lg border border-crema-200/30 bg-roast-950/80 px-3 text-sm text-crema-50"
            >
              <option value="today">امروز</option>
              <option value="yesterday">دیروز</option>
              <option value="week">۷ روز گذشته</option>
              <option value="month">ماه جاری</option>
              <option value="custom">بازه دلخواه</option>
            </select>
          </label>
          {period === 'custom' && (
            <>
              <label className="grid gap-1 text-xs font-semibold text-crema-200">
                از تاریخ
                <input
                  type="date"
                  value={customFrom}
                  onChange={(event) => setCustomFrom(event.target.value)}
                  className="min-h-11 rounded-lg border border-crema-200/30 bg-roast-950/80 px-3 text-sm text-crema-50"
                />
              </label>
              <label className="grid gap-1 text-xs font-semibold text-crema-200">
                تا تاریخ
                <input
                  type="date"
                  value={customTo}
                  onChange={(event) => setCustomTo(event.target.value)}
                  className="min-h-11 rounded-lg border border-crema-200/30 bg-roast-950/80 px-3 text-sm text-crema-50"
                />
              </label>
            </>
          )}
          <GlassButton
            variant="ghost"
            onClick={() => setReloadKey((key) => key + 1)}
            disabled={loading}
            aria-label="به‌روزرسانی گزارش"
          >
            {loading ? 'در حال دریافت...' : 'به‌روزرسانی'}
          </GlassButton>
          <GlassButton variant="ghost" onClick={logout}>خروج ({user.role})</GlassButton>
        </div>
      </div>

      {error && (
        <GlassPanel strong role="alert" className="mb-6 flex flex-wrap items-center justify-between gap-4 p-4">
          <p className="text-sm text-ember-400">{error}</p>
          <GlassButton variant="ghost" onClick={() => setReloadKey((key) => key + 1)}>تلاش دوباره</GlassButton>
        </GlassPanel>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <GlassPanel strong className="p-5 sm:p-6">
          <p className="text-sm text-crema-200">تعداد سفارش‌ها</p>
          <p className="mt-3 font-display text-3xl font-bold">{loading ? '—' : report.periodOrders.length}</p>
          <p className="mt-2 text-xs text-crema-200/70">در بازه انتخاب‌شده</p>
        </GlassPanel>
        <GlassPanel strong className="p-5 sm:p-6">
          <p className="text-sm text-crema-200">فروش ثبت‌شده</p>
          <p className="mt-3 font-display text-2xl font-bold sm:text-3xl">{loading ? '—' : formatPrice(report.sales)}</p>
          <p className="mt-2 text-xs text-crema-200/70">سفارش‌های غیرلغوشده</p>
        </GlassPanel>
        <GlassPanel strong className="p-5 sm:p-6">
          <p className="text-sm text-crema-200">دخل خالص</p>
          <p className="mt-3 font-display text-2xl font-bold text-caramel-400 sm:text-3xl">{loading ? '—' : formatPrice(report.income)}</p>
          <p className="mt-2 text-xs text-crema-200/70">پرداخت‌های ثبت‌شده در این بازه</p>
        </GlassPanel>
        <GlassPanel strong className="p-5 sm:p-6">
          <p className="text-sm text-crema-200">دریافت نقدی</p>
          <p className="mt-3 font-display text-2xl font-bold text-caramel-400 sm:text-3xl">{loading ? '—' : formatPrice(report.cashIncome)}</p>
          <p className="mt-2 text-xs text-crema-200/70">نقدی خالص پس از کسر بازپرداخت</p>
        </GlassPanel>
        <GlassPanel strong className="p-5 sm:p-6">
          <p className="text-sm text-crema-200">قرض باقی‌مانده</p>
          <p className="mt-3 font-display text-2xl font-bold text-ember-400 sm:text-3xl">{loading ? '—' : formatPrice(report.debt)}</p>
          <p className="mt-2 text-xs text-crema-200/70">مانده پرداخت سفارش‌های این بازه</p>
        </GlassPanel>
      </div>

      <GlassPanel as="section" strong className="mt-8 overflow-hidden">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-crema-200/15 px-5 py-5 sm:px-6">
          <div>
            <h3 className="font-display text-xl font-bold">سفارش‌ها</h3>
            <p className="mt-1 text-sm text-crema-200/75">{invalidRange ? 'ابتدا بازه تاریخ را اصلاح کنید.' : `${report.periodOrders.length} سفارش در بازه انتخاب‌شده`}</p>
          </div>
          <span className="text-xs text-crema-200/70">مبلغ‌ها به دلار</span>
        </div>
        {loading ? (
          <p className="p-6 text-sm text-crema-200">در حال بارگذاری سفارش‌ها...</p>
        ) : report.periodOrders.length === 0 ? (
          <p className="p-6 text-sm text-crema-200">برای این بازه سفارشی ثبت نشده است.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-160 text-right text-sm">
              <thead className="bg-white/3 text-xs text-crema-200">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">سفارش</th>
                  <th scope="col" className="px-5 py-3 font-semibold">زمان</th>
                  <th scope="col" className="px-5 py-3 font-semibold">میز</th>
                  <th scope="col" className="px-5 py-3 font-semibold">وضعیت</th>
                  <th scope="col" className="px-5 py-3 font-semibold">مبلغ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-crema-200/10">
                {report.periodOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-white/3">
                    <td className="whitespace-nowrap px-5 py-4 font-semibold">#{order.order_number || order.id}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-crema-200">{new Date(order.created_at).toLocaleString('fa-IR')}</td>
                    <td className="px-5 py-4 text-crema-200">{order.table_id ?? '—'}</td>
                    <td className="px-5 py-4 text-crema-200">{ORDER_STATUS_LABELS[order.status] || order.status || '—'}</td>
                    <td className="whitespace-nowrap px-5 py-4 font-mono">{formatPrice(getOrderTotal(order))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassPanel>

      {isAdmin && (
        <div className="mt-12">
          <div className="mb-5">
            <p className="text-sm font-semibold text-caramel-400">مدیریت منو</p>
            <h3 className="mt-1 font-display text-2xl font-bold">افزودن دسته‌بندی و محصول</h3>
          </div>
          <div className="grid items-start gap-5 lg:grid-cols-2">
            <AddCategoryForm />
            <AddProductForm />
          </div>
          <div className="mt-5 max-w-xl">
            <AddTableForm />
          </div>
        </div>
      )}
    </SectionShell>
  )
}