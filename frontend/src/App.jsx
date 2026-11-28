import { useState, useEffect } from 'react'
import CustomerJourneyPage from './pages/CustomerJourneyPage'
import LoginForm from './auth/components/LoginForm'
import SignupForm from './auth/components/SignupForm'
import Dashboard from './dashboard/components/Dashboard'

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

const goHome = () => {
  window.location.hash = '#/'
}

const CenteredPage = ({ children }) => (
  <div className="cafe-backdrop flex min-h-screen items-center justify-center px-4">
    {children}
  </div>
)

const App = () => {
  const [view, setView] = useState(getViewFromHash)

  useEffect(() => {
    const onHashChange = () => setView(getViewFromHash())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  if (view === VIEWS.LOGIN) {
    return (
      <CenteredPage>
        <LoginForm onSuccess={goHome} />
      </CenteredPage>
    )
  }

  if (view === VIEWS.SIGNUP) {
    return (
      <CenteredPage>
        <SignupForm onSuccess={goHome} />
      </CenteredPage>
    )
  }

  if (view === VIEWS.DASHBOARD) {
    return (
      <div className="cafe-backdrop min-h-screen">
        <Dashboard />
      </div>
    )
  }

  return <CustomerJourneyPage />
}

export default App
