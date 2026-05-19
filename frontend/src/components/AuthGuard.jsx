import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { supabaseConfigured } from '../utils/supabase'
import Spinner from './Spinner'

export default function AuthGuard({ children, requireAdmin = false }) {
  const { user, isAdmin, loading } = useAuth()
  const location = useLocation()

  if (!supabaseConfigured()) {
    return (
      <div className="page">
        <div className="card">
          <h2>Authentication not configured</h2>
          <p>
            This build doesn't have <code>VITE_SUPABASE_URL</code> and{' '}
            <code>VITE_SUPABASE_ANON_KEY</code> set in{' '}
            <code>frontend/.env</code>. Set them and restart the dev server to
            use this page. The public <a href="/verify">Verify</a> page still
            works without them.
          </p>
        </div>
      </div>
    )
  }

  if (loading) {
    return <div style={{ padding: '3rem', display: 'flex', justifyContent: 'center' }}><Spinner /></div>
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="page">
        <div className="access-denied">
          <strong>Admin access required.</strong>
          <p>You're signed in, but this area is for staff reviewers only.</p>
        </div>
      </div>
    )
  }

  return children
}
