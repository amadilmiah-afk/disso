import { Link } from 'react-router-dom'
import { useApplications } from '../hooks/useApplications'
import Spinner from '../components/Spinner'

const STATUS_LABEL = {
  pending: 'Under review',
  approved: 'Approved',
  rejected: 'Rejected',
  revoked: 'Revoked',
}

function StatusPill({ status }) {
  return <span className={`status-pill status-${status}`}>{STATUS_LABEL[status] || status}</span>
}

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function MyCardsPage() {
  const { applications, loading, error } = useApplications({ scope: 'mine' })

  return (
    <div className="page my-cards-page">
      <header className="page-head">
        <div className="page-head-row">
          <h2>My cards</h2>
          <Link to="/apply" className="btn-primary">+ New application</Link>
        </div>
        <p>Applications and issued certificates linked to your account.</p>
      </header>

      {loading && <Spinner label="Loading your cards…" />}
      {error && <p className="msg-error">{error}</p>}

      {!loading && applications.length === 0 && (
        <>
          <div className="card empty-state">
            <div className="empty-icon">🃏</div>
            <h3>No applications yet</h3>
            <p>
              Submit your first graded card to get a blockchain-verified certificate.
              Once approved, it'll appear here with a QR code any buyer can scan to verify authenticity.
            </p>
            <Link to="/apply" className="btn-primary btn-lg">Apply to certify a card</Link>
          </div>

          <div className="how-it-works-mini">
            <h4>How it works</h4>
            <div className="mini-steps">
              <div className="mini-step">
                <span className="mini-step-num">1</span>
                <div>
                  <strong>Submit your card</strong>
                  <p>Upload photos and card details for review.</p>
                </div>
              </div>
              <div className="mini-step-divider" />
              <div className="mini-step">
                <span className="mini-step-num">2</span>
                <div>
                  <strong>Admin review</strong>
                  <p>We verify the evidence against your grade.</p>
                </div>
              </div>
              <div className="mini-step-divider" />
              <div className="mini-step">
                <span className="mini-step-num">3</span>
                <div>
                  <strong>Certificate issued</strong>
                  <p>Your QR code is anchored to the blockchain.</p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {applications.length > 0 && (
        <ul className="card-list">
          {applications.map((app) => (
            <li key={app.id}>
              <Link to={`/my-cards/${app.id}`} className="card-row">
                <div className="card-row-main">
                  <h3>{app.card_name}</h3>
                  <p className="mono muted">#{app.serial}</p>
                  <p className="muted">
                    Grade {app.grade} · {app.year}
                  </p>
                </div>
                <div className="card-row-meta">
                  <StatusPill status={app.status} />
                  <p className="muted">Submitted {formatDate(app.submitted_at)}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
