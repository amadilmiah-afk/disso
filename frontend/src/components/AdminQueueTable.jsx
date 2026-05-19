import { Link } from 'react-router-dom'

const STATUS_LABEL = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  revoked: 'Revoked',
}

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function AdminQueueTable({ rows, emptyMessage = 'No applications.' }) {
  if (!rows || rows.length === 0) {
    return <p className="muted">{emptyMessage}</p>
  }

  return (
    <table className="queue-table">
      <thead>
        <tr>
          <th>Card</th>
          <th>Serial</th>
          <th>Grade</th>
          <th>Submitted</th>
          <th>Status</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id}>
            <td>
              <strong>{row.card_name}</strong>
              <br />
              <span className="muted">{row.year}</span>
            </td>
            <td className="mono">{row.serial}</td>
            <td>{row.grade}</td>
            <td>{formatDate(row.submitted_at)}</td>
            <td>
              <span className={`status-pill status-${row.status}`}>
                {STATUS_LABEL[row.status] || row.status}
              </span>
            </td>
            <td>
              <Link to={`/admin/review/${row.id}`} className="btn-secondary">
                Review
              </Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
