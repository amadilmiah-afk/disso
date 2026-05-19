import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../components/Toast'
import { useApplications } from '../hooks/useApplications'
import { useRegistry } from '../hooks/useRegistry'
import { useWallet } from '../hooks/useWallet'
import { useStorage } from '../hooks/useStorage'
import TransferModal from '../components/TransferModal'
import CertQR from '../components/CertQR'
import WalletBar from '../components/WalletBar'
import { SEPOLIA_RPC } from '../utils/config'
import ABI from '../abi/CertificateRegistry.json'
import { ethers } from 'ethers'
import { CONTRACT_ADDRESS } from '../utils/config'

const STATUS_LABEL = {
  pending: 'Under review',
  approved: 'Certificate issued',
  rejected: 'Rejected',
  revoked: 'Revoked',
}

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric',
  })
}

export default function MyCardDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const { getApplication } = useApplications({ scope: 'mine' })
  const { account, signer, connecting, error: walletErr, connect } = useWallet()
  const readProvider = new ethers.JsonRpcProvider(SEPOLIA_RPC)
  const { transferCertificate, getCertificate, getTransferHistory } = useRegistry(signer || readProvider)
  const { signedUrls } = useStorage('evidence')

  const toast = useToast()
  const [app, setApp] = useState(null)
  const [loading, setLoading] = useState(true)
  const [imageUrls, setImageUrls] = useState([])
  const [onChainOwner, setOnChainOwner] = useState(null)
  const [provenance, setProvenance] = useState([])
  const [provenanceLoading, setProvenanceLoading] = useState(false)
  const [showTransfer, setShowTransfer] = useState(false)
  const [transferBusy, setTransferBusy] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    async function load() {
      setLoading(true)
      try {
        const data = await getApplication(id)
        if (!mounted) return
        setApp(data)

        if (data.evidence_paths?.length) {
          const urls = await signedUrls(data.evidence_paths)
          if (mounted) setImageUrls(urls)
        }

        if (data.cert_id) {
          setProvenanceLoading(true)
          try {
            const rp = new ethers.JsonRpcProvider(SEPOLIA_RPC)
            const c = new ethers.Contract(CONTRACT_ADDRESS, ABI, rp)
            const [issuedEvts, xferEvts] = await Promise.all([
              c.queryFilter(c.filters.CertificateIssued(data.cert_id)),
              c.queryFilter(c.filters.CertificateTransferred(data.cert_id)),
            ])
            const issued = issuedEvts.map((e) => ({
              type: 'issued',
              from: e.args.issuer,
              to: e.args.initialOwner,
              at: Number(e.args.issuedAt),
              txHash: e.transactionHash,
              blockNumber: e.blockNumber,
            }))
            const xfers = xferEvts.map((e) => ({
              type: 'transfer',
              from: e.args.from,
              to: e.args.to,
              at: Number(e.args.at),
              txHash: e.transactionHash,
              blockNumber: e.blockNumber,
            }))
            const sorted = [...issued, ...xfers].sort((a, b) => a.blockNumber - b.blockNumber)
            if (mounted) setProvenance(sorted)
          } catch {
            // provenance is best-effort — don't block the rest of the page
          } finally {
            if (mounted) setProvenanceLoading(false)
          }
        }
      } catch (e) {
        if (mounted) setError(e.message || 'Could not load application')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => { mounted = false }
  }, [id])

  async function handleTransfer(certId, newOwner) {
    setError(null)
    setTransferBusy(true)
    try {
      const receipt = await transferCertificate(certId, newOwner)

      setProvenance((prev) => [
        ...prev,
        {
          type: 'transfer',
          from: account,
          to: newOwner,
          at: Math.floor(Date.now() / 1000),
          txHash: receipt.transactionHash || receipt.hash,
          blockNumber: Infinity,
        },
      ])

      toast({ message: `Transferred to ${newOwner.slice(0, 10)}… successfully`, type: 'success' })
      setOnChainOwner(newOwner)
      setShowTransfer(false)
    } catch (e) {
      setError(e.reason || e.shortMessage || e.message || 'Transfer failed')
    } finally {
      setTransferBusy(false)
    }
  }

  if (loading) return <p className="msg-loading" style={{ padding: '2rem' }}>Loading…</p>
  if (!app) return <p className="msg-error" style={{ padding: '2rem' }}>{error || 'Not found'}</p>

  const isApproved = app.status === 'approved'
  const displayOwner = onChainOwner || app.owner_address

  return (
    <div className="page my-card-detail">
      <header className="page-head">
        <Link to="/my-cards" className="back-link">← My cards</Link>
        <h2>{app.card_name}</h2>
        <span className={`status-pill status-${app.status}`}>{STATUS_LABEL[app.status]}</span>
      </header>

      {error && <p className="msg-error">{error}</p>}

      <div className="detail-layout">
        <div className="detail-left">
          <div className="card">
            <h3>Card details</h3>
            <dl className="detail-list">
              <dt>Serial</dt><dd className="mono">{app.serial}</dd>
              <dt>Grade</dt><dd>{app.grade} ({app.grading_company || 'PSA'})</dd>
              <dt>Year</dt><dd>{app.year}</dd>
              <dt>Submitted</dt><dd>{formatDate(app.submitted_at)}</dd>
              {app.reviewed_at && <><dt>Reviewed</dt><dd>{formatDate(app.reviewed_at)}</dd></>}
            </dl>
          </div>

          {app.status === 'rejected' && app.rejection_reason && (
            <div className="card card-rejected">
              <h3>Rejection reason</h3>
              <p>{app.rejection_reason}</p>
              <p className="muted">
                Please address the issue and{' '}
                <Link to="/apply">submit a new application</Link>.
              </p>
            </div>
          )}

          {isApproved && (
            <div className="card">
              <h3>Certificate QR code</h3>
              <p className="muted">
                Share this with buyers to let them verify authenticity instantly.
              </p>
              <CertQR certId={app.cert_id} subjectHash={app.subject_hash} />
              <p className="muted" style={{ marginTop: '0.75rem', fontSize: '0.8rem' }}>
                <a
                  href={`https://sepolia.etherscan.io/tx/${app.tx_hash}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  View issuance on Etherscan ↗
                </a>
              </p>
            </div>
          )}
        </div>

        {isApproved && (
          <div className="detail-right">
            <div className="card">
              <h3>Ownership</h3>
              <p className="muted">Current on-chain owner:</p>
              <p className="mono">{displayOwner || '—'}</p>

              <h4 style={{ marginTop: '1.25rem' }}>Provenance trail</h4>
              <p className="muted" style={{ fontSize: '0.8rem', marginBottom: '0.75rem' }}>
                Read directly from Ethereum — tamper-proof.
              </p>
              {provenanceLoading && <p className="muted" style={{ fontSize: '0.85rem' }}>Loading chain events…</p>}
              {!provenanceLoading && provenance.length === 0 && (
                <p className="muted" style={{ fontSize: '0.85rem' }}>No on-chain events found.</p>
              )}
              {provenance.length > 0 && (
                <ol className="provenance-trail">
                  {provenance.map((e, i) => (
                    <li key={e.txHash || i} className={`provenance-item provenance-${e.type}`}>
                      <span className="provenance-badge">{e.type === 'issued' ? 'Issued' : 'Transferred'}</span>
                      <div className="provenance-detail">
                        <span className="mono">{e.to.slice(0, 10)}…{e.to.slice(-4)}</span>
                        <span className="muted"> · {e.at ? new Date(e.at * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}</span>
                        {e.txHash && (
                          <a
                            href={`https://sepolia.etherscan.io/tx/${e.txHash}`}
                            target="_blank"
                            rel="noreferrer"
                            className="provenance-tx"
                          >
                            ↗ Etherscan
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              )}

              <div style={{ marginTop: '1rem' }}>
                <h4>Transfer this card</h4>
                <p className="muted">
                  Selling your card? Transfer the certificate to the buyer's
                  wallet. They'll need MetaMask to verify ownership.
                </p>
                <WalletBar
                  account={account}
                  connecting={connecting}
                  error={walletErr}
                  onConnect={connect}
                />
                {account && (
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ marginTop: '0.75rem' }}
                    onClick={() => setShowTransfer(true)}
                  >
                    Transfer ownership
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {showTransfer && (
        <TransferModal
          certId={app.cert_id}
          onTransfer={handleTransfer}
          onClose={() => setShowTransfer(false)}
          busy={transferBusy}
        />
      )}
    </div>
  )
}
