import { useState } from 'react'
import { computeCertId } from '../utils/evidence'

export default function RevokeForm({ onRevoke }) {
  const [serial, setSerial] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [done, setDone] = useState(false)
  const [awaitingConfirm, setAwaitingConfirm] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setDone(false)

    // two-click guard — revocation is irreversible
    if (!awaitingConfirm) {
      setAwaitingConfirm(true)
      return
    }

    setLoading(true)
    try {
      const certId = computeCertId(serial)
      await onRevoke(certId)
      setDone(true)
      setSerial('')
      setAwaitingConfirm(false)
    } catch (e) {
      setError(e.reason || e.message || 'Revocation failed')
      setAwaitingConfirm(false)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <h3>Revoke Certificate</h3>
      <form onSubmit={handleSubmit}>
        <label>
          PSA Serial Number
          <input
            value={serial}
            onChange={(e) => { setSerial(e.target.value); setAwaitingConfirm(false) }}
            required
            placeholder="e.g. PSA-1234567"
            autoComplete="off"
          />
        </label>

        {awaitingConfirm && !loading && (
          <p className="msg-warn">This cannot be undone. Click &ldquo;Confirm Revoke&rdquo; to proceed.</p>
        )}

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <button type="submit" className="btn-danger" disabled={loading}>
            {loading ? 'Revoking…' : awaitingConfirm ? 'Confirm Revoke' : 'Revoke Certificate'}
          </button>
          {awaitingConfirm && !loading && (
            <button type="button" className="btn-outline" onClick={() => setAwaitingConfirm(false)}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {error && <p className="msg-error">{error}</p>}
      {done && <p className="msg-success">Certificate revoked.</p>}
    </div>
  )
}
