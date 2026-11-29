import { useEffect, useState } from 'react'
import { useAuthStore } from '../../auth/store'
import request from '../../share/shared/request'
import GlassPanel from '../../share/components/GlassPanel'
import GlassButton from '../../share/components/GlassButton'
import SectionShell from '../../share/components/SectionShell'
import { formatPrice } from '../../share/utils/formatPrice'
import AddCategoryForm from './AddCategoryForm'
import AddOrderForm from './AddOrderForm'

const ALLOWED_ROLES = ['admin', 'manager', 'cashier']

export default function Dashboard() {
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)

  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    activeTables: 0,
  })
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)

  const allowed = Boolean(user && ALLOWED_ROLES.includes(user.role))
  const isAdmin = Boolean(user && user.role === 'admin')

  useEffect(() => {
    if (!allowed) return
    const loadDashboard = async () => {
      try {
        const [ordersRes, tablesRes] = await Promise.all([
          request('/orders', { method: 'GET' }),
          request('/tables', { method: 'GET' }),
        ])
        const orders = ordersRes?.data ?? ordersRes
        const tables = tablesRes?.data ?? tablesRes

        setStats({
          totalOrders: orders.length,
          totalRevenue: orders.reduce((sum, o) => sum + Number(o.subtotal || 0), 0),
          activeTables: tables.filter((t) => t.status === 'occupied').length,
        })
        setRecentOrders(orders.slice(0, 10))
      } catch (err) {
        console.error('Dashboard load error:', err)
      } finally {
        setLoading(false)
      }
    }
    loadDashboard()
  }, [allowed])

  if (!allowed) {
    return (
      <SectionShell id="dashboard" eyebrow="Dashboard" title="Access Denied">
        <GlassPanel strong className="w-full max-w-md mx-auto p-8 text-center">
          <h2 className="text-2xl font-display font-bold mb-4">Access Denied</h2>
          <p className="mb-6 text-crema-200">
            Only admin, manager, and cashier can view the dashboard.
          </p>
          <GlassButton variant="ghost" onClick={logout}>
            Sign Out
          </GlassButton>
        </GlassPanel>
      </SectionShell>
    )
  }

  return (
    <SectionShell id="dashboard" eyebrow="Dashboard" title={`Welcome, ${user.full_name || user.email}`}>
      <div className="grid gap-6 sm:grid-cols-3">
        <GlassPanel strong className="p-6">
          <p className="text-sm text-crema-200">Total Orders</p>
          <p className="text-3xl font-display font-bold">{stats.totalOrders}</p>
        </GlassPanel>
        <GlassPanel strong className="p-6">
          <p className="text-sm text-crema-200">Total Revenue</p>
          <p className="text-3xl font-display font-bold">{formatPrice(stats.totalRevenue)}</p>
        </GlassPanel>
        <GlassPanel strong className="p-6">
          <p className="text-sm text-crema-200">Active Tables</p>
          <p className="text-3xl font-display font-bold">{stats.activeTables}</p>
        </GlassPanel>
      </div>

      <GlassPanel strong className="mt-8 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Recent Orders</h3>
          <GlassButton variant="ghost" size="sm" onClick={logout}>
            Sign Out ({user.role})
          </GlassButton>
        </div>
        {loading ? (
          <p className="text-crema-200">Loading...</p>
        ) : recentOrders.length === 0 ? (
          <p className="text-crema-200">No orders yet.</p>
        ) : (
          <ul className="divide-y divide-crema-200/20">
            {recentOrders.map((order) => (
              <li key={order.id} className="py-4 flex justify-between items-center">
                <div>
                  <p className="font-semibold">Order #{order.id}</p>
                  <p className="text-sm text-crema-200">
                    Table {order.table_id ?? '—'} • {order.status ?? 'pending'}
                  </p>
                </div>
                <span className="font-mono text-sm">{formatPrice(order.subtotal || 0)}</span>
              </li>
            ))}
          </ul>
        )}
      </GlassPanel>

      {isAdmin && (
        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          <AddCategoryForm />
          <AddOrderForm />
        </div>
      )}
    </SectionShell>
  )
}