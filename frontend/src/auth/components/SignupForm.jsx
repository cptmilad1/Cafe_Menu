import { useState } from 'react'
import GlassPanel from '../../share/components/GlassPanel'
import GlassButton from '../../share/components/GlassButton'
import request from '../../share/shared/request'
import { useAuthStore } from '../store'

export default function SignupForm({ onSuccess }) {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const setAuth = useAuthStore((state) => state.setAuth)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await request('/auth/signup', {
        method: 'POST',
        body: { full_name: fullName, email, password },
      })
      const payload = data?.data ?? data
      setAuth(payload.user, payload.token)
      if (onSuccess) onSuccess(payload.user)
    } catch (err) {
      setError(err.message || 'Signup failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <GlassPanel strong className="w-full max-w-md mx-auto p-8">
      <h2 className="text-2xl font-display font-bold mb-6 text-center">Create Account</h2>
      {error && (
        <p className="mb-4 text-sm text-ember-400 text-center">{error}</p>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold mb-1">Full Name</label>
          <input
            type="text"
            required
            className="w-full rounded-xl border border-crema-200/50 bg-roast-950/70 px-4 py-2 text-crema-50 focus:outline-none focus:ring-2 focus:ring-caramel-400"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>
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
            minLength={8}
            className="w-full rounded-xl border border-crema-200/50 bg-roast-950/70 px-4 py-2 text-crema-50 focus:outline-none focus:ring-2 focus:ring-caramel-400"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <GlassButton type="submit" className="w-full" disabled={loading}>
          {loading ? 'Creating...' : 'Sign Up'}
        </GlassButton>
      </form>
      <p className="mt-6 text-sm text-center text-crema-200">
        Already have an account?{' '}
        <button type="button" onClick={() => window.location.hash = '#/login'} className="text-caramel-400 hover:underline">
          Sign in
        </button>
      </p>
    </GlassPanel>
  )
}