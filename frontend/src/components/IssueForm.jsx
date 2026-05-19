import { useState } from 'react'
import { ethers } from 'ethers'
import { computeCertId, computeSubjectHash } from '../utils/evidence'
import CertQR from './CertQR'

const EMPTY = { serial: '', cardName: '', grade: '', year: '', owner: '' }

export default function IssueForm({ onIssue, defaultOwner }) {
  const [form, setForm] = useState({ ...EMPTY, owner: defaultOwner || '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setResult(null)

    const ownerAddr = form.owner.trim()
    if (!ethers.isAddress(ownerAddr)) {
      setError('Owner address is not a valid Ethereum address.')
      return
    }

    setLoading(true)
    try {
      const certId = computeCertId(form.serial)
      const subjectHash = computeSubjectHash({
        serial: form.serial,
        grade: Number(form.grade),
        cardName: form.cardName,
        year: Number(form.year),
      })

      const receipt = await onIssue(certId, subjectHash, ownerAddr)
      setResult({ certId, subjectHash, txHash: receipt.hash, owner: ownerAddr })
      setForm({ ...EMPTY, owner: defaultOwner || '' })
    } catch (e) {
      // ethers v6 puts the revert reason in e.reason
      setError(e.reason || e.shortMessage || e.message || 'Transaction failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card">
      <h3>Issue Certificate</h3>
      <p className="card-sub">
        Use this for a direct issue (bypassing the application queue).
      </p>
      <form onSubmit={handleSubmit}>
        <label>
          PSA Serial Number
          <input
            name="serial"
            value={form.serial}
            onChange={handleChange}
            required
            placeholder="e.g. PSA-1234567"
            autoComplete="off"
          />
        </label>

        <label>
          Card Name
          <input
            name="cardName"
            value={form.cardName}
            onChange={handleChange}
            required
            placeholder="e.g. Charizard Holo 1st Edition"
            autoComplete="off"
          />
        </label>

        <div className="form-row">
          <label>
            Grade
            <input
              name="grade"
              type="number"
              min="1"
              max="10"
              step="0.5"
              value={form.grade}
              onChange={handleChange}
              required
              placeholder="1–10"
            />
          </label>

          <label>
            Year
            <input
              name="year"
              type="number"
              min="1990"
              max="2099"
              value={form.year}
              onChange={handleChange}
              required
              placeholder="e.g. 1999"
            />
          </label>
        </div>

        <label>
          Initial Owner (wallet address)
          <input
            name="owner"
            value={form.owner}
            onChange={handleChange}
            required
            placeholder="0x…"
            autoComplete="off"
            spellCheck={false}
          />
        </label>

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Issuing on-chain…' : 'Issue Certificate'}
        </button>
      </form>

      {error && <p className="msg-error">{error}</p>}

      {result && (
        <div className="issue-result">
          <p className="msg-success">
            Certificate issued to {result.owner.slice(0, 10)}….{' '}
            <a
              href={`https://sepolia.etherscan.io/tx/${result.txHash}`}
              target="_blank"
              rel="noreferrer"
            >
              View on Etherscan ↗
            </a>
          </p>
          <CertQR certId={result.certId} subjectHash={result.subjectHash} />
        </div>
      )}
    </div>
  )
}
