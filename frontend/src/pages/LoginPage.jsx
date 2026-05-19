import { useState } from 'react'
import { useNavigate, useLocation, Navigate, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { supabaseConfigured } from '../utils/supabase'

const MODES = { SIGN_IN: 'sign-in', SIGN_UP: 'sign-up' }

export default function LoginPage() {
  const {
    user,
    loading,
    signInWithEmail,
    signUpWithEmail,
    signInWithProvider,
  } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [mode, setMode] = useState(MODES.SIGN_IN)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [info, setInfo] = useState(null)

  const redirectTo = location.state?.from || '/my-cards'

  if (!supabaseConfigured()) {
    return (
      <div className="page">
        <div className="card">
          <h2>Login not available</h2>
          <p>
            This build is missing <code>VITE_SUPABASE_URL</code> /{' '}
            <code>VITE_SUPABASE_ANON_KEY</code>. You can still use the public{' '}
            <Link to="/verify">Verify</Link> page.
          </p>
        </div>
      </div>
    )
  }

  if (!loading && user) return <Navigate to={redirectTo} replace />

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setInfo(null)
    setBusy(true)
    try {
      if (mode === MODES.SIGN_IN) {
        await signInWithEmail(email, password)
        navigate(redirectTo, { replace: true })
      } else {
        await signUpWithEmail(email, password, displayName)
        setInfo(
          'Account created. Check your email for a confirmation link before signing in.'
        )
        setMode(MODES.SIGN_IN)
      }
    } catch (e) {
      setError(e.message || 'Sign-in failed')
    } finally {
      setBusy(false)
    }
  }

  async function handleOauth(provider) {
    setError(null)
    try {
      await signInWithProvider(provider)
    } catch (e) {
      setError(e.message || 'OAuth sign-in failed')
    }
  }

  return (
    <div className="page login-page">
      <div className="card auth-card">
        <h2>{mode === MODES.SIGN_IN ? 'Sign in' : 'Create an account'}</h2>
        <p className="card-sub">
          {mode === MODES.SIGN_IN
            ? 'Welcome back. Sign in to manage your card applications and transfers.'
            : 'Sign up to submit cards for grading certification.'}
        </p>

        <div className="oauth-row">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => handleOauth('google')}
            disabled={busy}
          >
            Continue with Google
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => handleOauth('apple')}
            disabled={busy}
          >
            Continue with Apple
          </button>
        </div>

        <div className="or-divider"><span>or</span></div>

        <form onSubmit={handleSubmit}>
          {mode === MODES.SIGN_UP && (
            <label>
              Display name
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Adil"
                autoComplete="name"
              />
            </label>
          )}

          <label>
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </label>

          <label>
            Password
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              autoComplete={mode === MODES.SIGN_IN ? 'current-password' : 'new-password'}
            />
          </label>

          <button type="submit" className="btn-primary" disabled={busy}>
            {busy
              ? 'Working…'
              : mode === MODES.SIGN_IN
              ? 'Sign in'
              : 'Create account'}
          </button>
        </form>

        {error && <p className="msg-error">{error}</p>}
        {info && <p className="msg-success">{info}</p>}

        <p className="auth-switch">
          {mode === MODES.SIGN_IN ? (
            <>
              New here?{' '}
              <button type="button" className="link-btn" onClick={() => setMode(MODES.SIGN_UP)}>
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button type="button" className="link-btn" onClick={() => setMode(MODES.SIGN_IN)}>
                Sign in
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  )
}
