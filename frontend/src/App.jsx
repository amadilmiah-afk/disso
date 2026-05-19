import { useState, useEffect } from 'react'
import { Routes, Route, NavLink, Navigate, Link, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import { ToastProvider } from './components/Toast'
import AuthGuard from './components/AuthGuard'
import ErrorBoundary from './components/ErrorBoundary'
import InstallPrompt from './components/InstallPrompt'

import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import VerifyPage from './pages/VerifyPage'
import ApplyPage from './pages/ApplyPage'
import MyCardsPage from './pages/MyCardsPage'
import MyCardDetail from './pages/MyCardDetail'
import AdminPage from './pages/AdminPage'
import AdminQueuePage from './pages/admin/AdminQueuePage'
import AdminReviewPage from './pages/admin/AdminReviewPage'
import AdminHistoryPage from './pages/admin/AdminHistoryPage'
import TermsPage from './pages/TermsPage'
import PrivacyPage from './pages/PrivacyPage'

function Nav() {
  const { user, isAdmin, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const location = useLocation()

  // Close menu on route change
  useEffect(() => { setOpen(false) }, [location.pathname])

  return (
    <header className="app-header">
      <div className="header-inner">
        <Link to="/" className="site-title">CardCert</Link>

        {/* Hamburger — visible only on mobile */}
        <button
          className="nav-hamburger"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          <span className={`hamburger-icon ${open ? 'open' : ''}`} />
        </button>

        <nav className={open ? 'nav-open' : ''}>
          <NavLink to="/verify" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            Verify
          </NavLink>
          {user && (
            <NavLink to="/my-cards" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              My cards
            </NavLink>
          )}
          {user && (
            <NavLink to="/apply" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Apply
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin/queue" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Admin
            </NavLink>
          )}
          {!user ? (
            <NavLink to="/login" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              Sign in
            </NavLink>
          ) : (
            <button className="nav-link nav-btn" onClick={signOut}>Sign out</button>
          )}
        </nav>
      </div>
    </header>
  )
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/verify" element={<VerifyPage />} />
      <Route
        path="/apply"
        element={<AuthGuard><ApplyPage /></AuthGuard>}
      />
      <Route
        path="/my-cards"
        element={<AuthGuard><MyCardsPage /></AuthGuard>}
      />
      <Route
        path="/my-cards/:id"
        element={<AuthGuard><MyCardDetail /></AuthGuard>}
      />

      {/* Legacy direct-issue admin page */}
      <Route
        path="/admin"
        element={<AuthGuard requireAdmin><AdminPage /></AuthGuard>}
      />
      <Route
        path="/admin/queue"
        element={<AuthGuard requireAdmin><AdminQueuePage /></AuthGuard>}
      />
      <Route
        path="/admin/review/:id"
        element={<AuthGuard requireAdmin><AdminReviewPage /></AuthGuard>}
      />
      <Route
        path="/admin/history"
        element={<AuthGuard requireAdmin><AdminHistoryPage /></AuthGuard>}
      />

      <Route path="/terms" element={<TermsPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
      <div className="app">
        <Nav />
        <InstallPrompt />
        <main className="app-main">
          <ErrorBoundary>
            <AppRoutes />
          </ErrorBoundary>
        </main>
        <footer className="app-footer">
          <p>
            <Link to="/terms">Terms</Link> · <Link to="/privacy">Privacy</Link>
            {' · '}
            <a href="https://github.com/amadilmiah-afk/disso" target="_blank" rel="noreferrer">
              GitHub ↗
            </a>
          </p>
        </footer>
      </div>
    </ToastProvider>
    </AuthProvider>
  )
}
