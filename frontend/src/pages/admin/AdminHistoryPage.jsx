import { Link } from 'react-router-dom'
import { useApplications } from '../../hooks/useApplications'
import AdminQueueTable from '../../components/AdminQueueTable'

export default function AdminHistoryPage() {
  const { applications, loading, error, refetch } = useApplications({ scope: 'all', status: null })

  // Exclude pending — history is the complete log of reviewed applications
  const reviewed = applications.filter((a) => a.status !== 'pending')

  return (
    <div className="page admin-page">
      <header className="page-head">
        <div className="page-head-row">
          <h2>History log</h2>
          <div className="head-links">
            <Link to="/admin/queue" className="btn-secondary">← Queue</Link>
            <button type="button" className="btn-icon" onClick={refetch} title="Refresh">↻</button>
          </div>
        </div>
        <p>All applications that have been approved, rejected, or revoked.</p>
      </header>

      {loading && <p className="msg-loading">Loading…</p>}
      {error && <p className="msg-error">{error}</p>}
      {!loading && (
        <AdminQueueTable
          rows={reviewed}
          emptyMessage="No reviewed applications yet."
        />
      )}
    </div>
  )
}
