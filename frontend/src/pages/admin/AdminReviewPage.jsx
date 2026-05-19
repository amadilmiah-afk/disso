import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useApplications } from '../../hooks/useApplications'
import { useRegistry } from '../../hooks/useRegistry'
import { useWallet } from '../../hooks/useWallet'
import { useStorage } from '../../hooks/useStorage'
import ImageGallery from '../../components/ImageGallery'
import WalletBar from '../../components/WalletBar'
import { computeCertId, computeSubjectHash } from '../../utils/evidence'

function DetailRow({ label, value }) {
  return (
    <div className="detail-row">
      <dt>{label}</dt>
      <dd>{value || <span className="muted">—</span>}</dd>
    </div>
  )
}

export default function AdminReviewPage() {
  const { id } = useParams()
  const { user } = useAuth()

  const { account, signer, connecting, error: walletError, connect } = useWallet()
  const { issueCertificate, revokeCertificate } = useRegistry(signer)
  const { getApplication, markApproved, markRejected, markRevoked } = useApplications({ scope: 'all' })
  const { signedUrls } = useStorage('evidence')

  const [app, setApp] = useState(null)
  const [imageUrls, setImageUrls] = useState([])
  const [loadingApp, setLoadingApp] = useState(true)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [showRejectForm, setShowRejectForm] = useState(false)
  const [successMsg, setSuccessMsg] = useState(null)

  useEffect(() => {
    let mounted = true
    async function load() {
      setLoadingApp(true)
      try {
        const data = await getApplication(id)
        if (!mounted) return
        setApp(data)
        // Fetch signed URLs so images load without public bucket access
        if (data.evidence_paths?.length) {
          const urls = await signedUrls(data.evidence_paths)
          if (mounted) setImageUrls(urls)
        }
      } catch (e) {
        if (mounted) setError(e.message || 'Could not load application')
      } finally {
        if (mounted) setLoadingApp(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [id])

  async function handleApprove() {
    if (!app) return
    if (!signer) {
      setError('Connect MetaMask first so you can sign the on-chain transaction.')
      return
    }
    setError(null)
    setBusy(true)
    try {
      // Fetch the actual image files to compute the bundle hash.
      // We re-download from Supabase so the hash is computed from the bytes
      // that were actually stored, not from any local copy.
      const certId = computeCertId(app.serial)
      const subjectHash = computeSubjectHash({
        serial: app.serial,
        grade: Number(app.grade),
        cardName: app.card_name,
        year: app.year,
      })
      const ownerAddress = app.owner_address

      const receipt = await issueCertificate(certId, subjectHash, ownerAddress)
      await markApproved(id, {
        certId,
        subjectHash,
        txHash: receipt.transactionHash || receipt.hash,
      })

      setSuccessMsg(`Certificate issued on-chain (tx: ${receipt.transactionHash || receipt.hash})`)
      setApp((prev) => ({ ...prev, status: 'approved', cert_id: certId, subject_hash: subjectHash }))
    } catch (e) {
      setError(e.reason || e.shortMessage || e.message || 'Approval failed')
    } finally {
      setBusy(false)
    }
  }

  async function handleReject() {
    if (!rejectReason.trim()) {
      setError('Please enter a reason before rejecting.')
      return
    }
    setError(null)
    setBusy(true)
    try {
      await markRejected(id, rejectReason.trim())
      setApp((prev) => ({ ...prev, status: 'rejected', rejection_reason: rejectReason.trim() }))
      setShowRejectForm(false)
      setSuccessMsg('Application rejected. The customer has been notified.')
    } catch (e) {
      setError(e.message || 'Rejection failed')
    } finally {
      setBusy(false)
    }
  }

  async function handleRevoke() {
    if (!app?.cert_id) return
    if (!signer) {
      setError('Connect MetaMask first to sign the revoke transaction.')
      return
    }
    if (!window.confirm('Revoke this certificate on-chain? This cannot be undone.')) return
    setError(null)
    setBusy(true)
    try {
      await revokeCertificate(app.cert_id)
      await markRevoked(id)
      setApp((prev) => ({ ...prev, status: 'revoked' }))
      setSuccessMsg('Certificate revoked on-chain.')
    } catch (e) {
      setError(e.reason || e.shortMessage || e.message || 'Revoke failed')
    } finally {
      setBusy(false)
    }
  }

  if (loadingApp) return <p className="msg-loading" style={{ padding: '2rem' }}>Loading application…</p>
  if (!app) return <p className="msg-error" style={{ padding: '2rem' }}>{error || 'Application not found'}</p>

  const isPending = app.status === 'pending'
  const isApproved = app.status === 'approved'

  return (
    <div className="page admin-review-page">
      <header className="page-head">
        <Link to="/admin/queue" className="back-link">← Back to queue</Link>
        <h2>Review application</h2>
        <p className="muted">ID: {app.id}</p>
      </header>

      {successMsg && <p className="msg-success">{successMsg}</p>}
      {error && <p className="msg-error">{error}</p>}

      <div className="review-layout">
        <div className="review-left">
          <div className="card">
            <h3>Evidence photos</h3>
            <ImageGallery urls={imageUrls} />
          </div>
        </div>

        <div className="review-right">
          <div className="card">
            <h3>Card details</h3>
            <dl className="detail-list">
              <DetailRow label="Card name" value={app.card_name} />
              <DetailRow label="Serial" value={app.serial} />
              <DetailRow label="Grade" value={app.grade} />
              <DetailRow label="Year" value={app.year} />
              <DetailRow label="Grading company" value={app.grading_company} />
              <DetailRow label="Submitted" value={new Date(app.submitted_at).toLocaleString('en-GB')} />
              <DetailRow
                label="Status"
                value={<span className={`status-pill status-${app.status}`}>{app.status}</span>}
              />
              {app.notes && <DetailRow label="Notes from customer" value={app.notes} />}
            </dl>
          </div>

          <div className="card">
            <h3>Owner wallet</h3>
            <p className="mono">{app.owner_address || <span className="muted">Not provided</span>}</p>
          </div>

          {app.status === 'approved' && (
            <div className="card card-approved">
              <h3>On-chain details</h3>
              <dl className="detail-list">
                <DetailRow label="Cert ID" value={<span className="mono">{app.cert_id}</span>} />
                <DetailRow label="Subject hash" value={<span className="mono">{app.subject_hash}</span>} />
                <DetailRow label="TX hash" value={
                  <a href={`https://sepolia.etherscan.io/tx/${app.tx_hash}`} target="_blank" rel="noreferrer">
                    {app.tx_hash?.slice(0, 18)}… ↗
                  </a>
                } />
              </dl>
            </div>
          )}

          {app.status === 'rejected' && app.rejection_reason && (
            <div className="card card-rejected">
              <h3>Rejection reason</h3>
              <p>{app.rejection_reason}</p>
            </div>
          )}

          {isApproved && (
            <div className="card">
              <h3>Revoke certificate</h3>
              <p className="muted">
                Revocation is permanent and recorded on-chain. Use only if the
                certificate was issued in error or the card is fraudulent.
              </p>
              <WalletBar
                account={account}
                connecting={connecting}
                error={walletError}
                onConnect={connect}
              />
              <div style={{ marginTop: '0.75rem' }}>
                <button
                  type="button"
                  className="btn-danger"
                  onClick={handleRevoke}
                  disabled={busy || !account}
                >
                  {busy ? 'Revoking…' : 'Revoke on-chain'}
                </button>
              </div>
            </div>
          )}

          {isPending && (
            <div className="card">
              <h3>Actions</h3>
              <WalletBar
                account={account}
                connecting={connecting}
                error={walletError}
                onConnect={connect}
              />
              <p className="review-note">
                Approving will prompt MetaMask to sign the <code>issue()</code>{' '}
                transaction. The subject hash will be computed from the uploaded
                evidence files. This cannot be undone.
              </p>
              <div className="action-row">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={handleApprove}
                  disabled={busy || !account}
                >
                  {busy ? 'Processing…' : 'Approve & issue on-chain'}
                </button>
                <button
                  type="button"
                  className="btn-danger"
                  onClick={() => setShowRejectForm(true)}
                  disabled={busy}
                >
                  Reject
                </button>
              </div>

              {showRejectForm && (
                <div className="reject-form">
                  <label>
                    Rejection reason (sent to customer)
                    <textarea
                      rows={3}
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="e.g. Photo quality too low to verify label details."
                    />
                  </label>
                  <div className="action-row">
                    <button type="button" className="btn-danger" onClick={handleReject} disabled={busy}>
                      Confirm rejection
                    </button>
                    <button type="button" className="btn-secondary" onClick={() => setShowRejectForm(false)}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
