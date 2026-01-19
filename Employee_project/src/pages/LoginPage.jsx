import {  useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'


function getDefaultRedirectForRole(role) {
  // For now, everyone lands on /dashboard; dashboards are role-aware.
  return '/dashboard'
}

export default function LoginPage() {
  const { login, isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  const from = location.state?.from?.pathname

  
  // Note: we intentionally don't auto-navigate here to avoid calling navigate() during render.

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)

    try {
      const loggedIn = await login({ email, password })
      const nextPath = from || getDefaultRedirectForRole(loggedIn.role)
      navigate(nextPath, { replace: true })
    } catch (err) {
      setError(err?.message || 'Login failed')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-vh-100 d-flex align-items-center py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-5">
            <div className="card shadow-sm">
              <div className="card-body p-4">
                <div className="mb-3">
                  <h1 className="h4 mb-1">Employee Management System</h1>
                  <div className="text-muted">Login (UI-only)</div>
                </div>

                {error ? (
                  <div className="alert alert-danger py-2" role="alert">
                    {error}
                  </div>
                ) : null}

                <form onSubmit={onSubmit} className="d-grid gap-3">
                  <div>
                    <label className="form-label">Email</label>
                    <input
                      className="form-control"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      autoComplete="email"
                      required
                    />
                  </div>

                  <div>
                    <label className="form-label">Password</label>
                    <input
                      className="form-control"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      required
                    />
                  </div>

                  <button className="btn btn-primary" disabled={isSubmitting}>
                    {isSubmitting ? 'Signing in…' : 'Sign in'}
                  </button>
                </form>

                <hr className="my-4" />
                
              </div>
            </div>

            <div className="text-center small text-muted mt-3">
              This is a frontend assignment app using mock data.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


