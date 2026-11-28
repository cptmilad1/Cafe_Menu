import { useState, useEffect } from 'react'
import CustomerJourneyPage from './pages/CustomerJourneyPage'
import LoginForm from './auth/components/LoginForm'
import SignupForm from './auth/components/SignupForm'
import Dashboard from './dashboard/components/Dashboard'
import { useAuthStore } from './auth/store'

const VIEWS = {
  HOME: 'home',
  LOGIN: 'login',
  SIGNUP: 'signup',
  DASHBOARD: 'dashboard',
}

function getViewFromHash() {
  const hash = window.location.hash.replace('#/', '').toLowerCase()
  switch (hash) {
    case 'login':
      return VIEWS.LOGIN
    case 'signup':
      return VIEWS.SIGNUP
    case 'dashboard':
      return VIEWS.DASHBOARD
    default:
      return VIEWS.HOME
  }
}

const App = () => {
  const [view, setView] = useState(getViewFromHash())
  const { isAuthenticated } = useAuthStore((state) => ({
    isAuthenticated: state.isAuthenticated,
  }))

  useEffect(() => {
    const onHashChange = () => {
      setView(getViewFromHash())
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  if (view === VIEWS.LOGIN) {
    return <LoginForm onSuccess={() => setView(VIEWS.HOME)} />
  }

  if (view === VIEWS.SIGNUP) {
    return <SignupForm onSuccess={() => setView(VIEWS.HOME)} />
  }

  if (view === VIEWS.DASHBOARD) {
    return <Dashboard />
  }

  return <CustomerJourneyPage />
}

export default App
