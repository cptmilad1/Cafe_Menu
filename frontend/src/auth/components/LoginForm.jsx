import { useState } from 'react'
import GlassPanel from '../../share/components/GlassPanel'
import GlassButton from '../../share/components/GlassButton'
import request from '../../share/shared/request'
import { useAuthStore } from '../store'

export default function LoginForm({ onSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const {setAuth} = useAuthStore()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await request('/auth/signin', {
        method: 'POST',
        body: { email, password },
      })
      const payload = data?.data ?? data
      setAuth(payload.user, payload.token)
      if (onSuccess) onSuccess(payload.user)
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <GlassPanel strong className="w-full max-w-md mx-auto p-8">
      <h2 className="text-2xl font-display font-bold mb-6 text-center">Login</h2>
      {error && (
        <p className="mb-4 text-sm text-ember-400 text-center">{error}</p>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold mb-1">Email</label>
          <input
            type="email"
            required
            className="w-full rounded-xl border border-crema-200/50 bg-roast-950/70 px-4 py-2 text-crema-50 focus:outline-none focus:ring-2 focus:ring-caramel-400"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-1">Password</label>
          <input
            type="password"
            required
            className="w-full rounded-xl border border-crema-200/50 bg-roast-950/70 px-4 py-2 text-crema-50 focus:outline-none focus:ring-2 focus:ring-caramel-400"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <GlassButton type="submit" className="w-full" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign In'}
        </GlassButton>
      </form>
      <p className="mt-6 text-sm text-center text-crema-200">
        Don't have an account?{' '}
        <button type="button" onClick={() => window.location.hash = '#/signup'} className="text-caramel-400 hover:underline">
          Sign up
        </button>
      </p>
    </GlassPanel>
  )
}