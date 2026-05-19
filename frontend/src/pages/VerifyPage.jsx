import { useState, useMemo } from 'react'
import { ethers } from 'ethers'
import { useRegistry } from '../hooks/useRegistry'
import QRScanner from '../components/QRScanner'
import VerifyResult from '../components/VerifyResult'
import { parseQrPayload, computeCertId, computeSubjectHash } from '../utils/evidence'
import { SEPOLIA_RPC } from '../utils/config'

// read-only — no wallet needed, anyone can verify
const readProvider = new ethers.JsonRpcProvider(SEPOLIA_RPC)

export default function VerifyPage() {
  const { verifyCertificate } = useRegistry(readProvider)

  const [mode, setMode] = useState('qr')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [inputError, setInputError] = useState(null)
  const [form, setForm] = useState({ serial: '', cardName: '', grade: '', year: '' })

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    setResult(null)
    setInputError(null)
  }

  async function runVerify(certId, subjectHash) {
    setLoading(true)
    setResult(null)
    setInputError(null)
    try {
      const res = await verifyCertificate(certId, subjectHash)
      setResult({
        valid: res.valid,
        status: Number(res.status),
        issuer: res.issuer,
        owner: res.owner,
        issuedAt: Number(res.issuedAt),
        revokedAt: Number(res.revokedAt),
      })
    } catch (e) {
      setInputError('Verification failed: ' + (e.message || 'unknown error'))
    } finally {
      setLoading(false)
    }
  }

  function handleScan(raw) {
    const parsed = parseQrPayload(raw)
    if (!parsed) {
      setInputError('Invalid QR code — this does not look like a certificate QR.')
      return
    }
    runVerify(parsed.certId, parsed.subjectHash)
  }

  function handleManualSubmit(e) {
    e.preventDefault()
    if (!form.serial) return
    const certId = computeCertId(form.serial)
    const subjectHash = computeSubjectHash({
      serial: form.serial,
      grade: Number(form.grade),
      cardName: form.cardName,
      year: Number(form.year),
    })
    runVerify(certId, subjectHash)
  }

  return (
    <div className="page verify-page">
      <h2>Verify Certificate</h2>

      <div className="mode-tabs">
        <button
          className={mode === 'qr' ? 'active' : ''}
          onClick={() => { setMode('qr'); setResult(null); setInputError(null) }}
        >
          Scan QR
        </button>
        <button
          className={mode === 'manual' ? 'active' : ''}
          onClick={() => { setMode('manual'); setResult(null); setInputError(null) }}
        >
          Enter Details
        </button>
      </div>

      {mode === 'qr' && <QRScanner onScan={handleScan} />}

      {mode === 'manual' && (
        <div className="card">
          <h3>Card Details</h3>
          <form onSubmit={handleManualSubmit}>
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

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Checking…' : 'Verify Certificate'}
            </button>
          </form>
        </div>
      )}

      {inputError && <p className="msg-error">{inputError}</p>}
      {loading && <p className="msg-loading">Checking blockchain…</p>}
      {result && <VerifyResult result={result} certId={result.certId} />}
    </div>
  )
}
