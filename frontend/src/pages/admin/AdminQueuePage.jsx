import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useApplications } from '../../hooks/useApplications'
import AdminQueueTable from '../../components/AdminQueueTable'
import { supabase } from '../../utils/supabase'

const FILTERS = [
  { label: 'Pending', value: 'pending' },
  { label: 'Approved', value: 'approved' },
  { label: 'Rejected', value: 'rejected' },
  { label: 'All', value: null },
]

function StatCard({ label, value, accent }) {
  return (
    <div className="stat-card" style={{ borderTopColor: accent }}>
      <span className="stat-value">{value ?? '—'}</span>
      <span className="stat-label">{label}</span>
    </div>
  )
}

function useAdminStats() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    if (!supabase) return
    async function fetch() {
      const statuses = ['pending', 'approved', 'rejected', 'revoked']
      const results = await Promise.all(
        statuses.map((s) =>
          supabase
            .from('applications')
            .select('*', { count: 'exact', head: true })
            .eq('status', s)
        )
      )
      setStats({
        pending:  results[0].count ?? 0,
        approved: results[1].count ?? 0,
        rejected: results[2].count ?? 0,
        revoked:  results[3].count ?? 0,
      })
    }
    fetch()
  }, [])

  return stats
}

export default function AdminQueuePage() {
  const [statusFilter, setStatusFilter] = useState('pending')
  const { applications, loading, error, refetch } = useApplications({
    scope: 'all',
    status: statusFilter,
  })
  const stats = useAdminStats()

  return (
    <div className="page admin-page" style={{ maxWidth: 900 }}>
      <header className="page-head">
        <div className="page-head-row">
          <h2>Admin Dashboard</h2>
          <div className="head-links">
            <Link to="/admin/history" className="btn-secondary">History log</Link>
            <Link to="/admin" className="btn-secondary">Issue manually</Link>
          </div>
        </div>
        <p>Review submitted applications and approve or reject them.</p>
      </header>

      <div className="stats-row">
        <StatCard label="Pending review" value={stats?.pending} accent="var(--warn)" />
        <StatCard label="Approved on-chain" value={stats?.approved} accent="var(--pass-border)" />
        <StatCard label="Rejected" value={stats?.rejected} accent="var(--danger)" />
        <StatCard label="Revoked" value={stats?.revoked} accent="var(--muted)" />
      </div>

      <div className="filter-tabs">
        {FILTERS.map((f) => (
          <button
            key={f.label}
            className={statusFilter === f.value ? 'active' : ''}
            onClick={() => setStatusFilter(f.value)}
          >
            {f.label}
          </button>
        ))}
        <button type="button" className="btn-icon" onClick={refetch} title="Refresh">
          ↻
        </button>
      </div>

      {loading && <p className="msg-loading">Loading queue…</p>}
      {error && <p className="msg-error">{error}</p>}
      {!loading && (
        <AdminQueueTable
          rows={applications}
          emptyMessage={
            statusFilter === 'pending'
              ? 'All caught up — no pending applications.'
              : 'No applications match this filter.'
          }
        />
      )}
    </div>
  )
}
