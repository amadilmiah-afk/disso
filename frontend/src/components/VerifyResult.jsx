import { useState } from 'react'
import { CONTRACT_ADDRESS } from '../utils/config'

const STATUS = { NONE: 0, ACTIVE: 1, REVOKED: 2 }
const ZERO_ADDR = '0x0000000000000000000000000000000000000000'

function getVerdict(valid, status) {
  if (valid) return { css: 'result-pass', heading: '✓ PASS', message: 'Certificate is active and the evidence matches.', code: 'MATCH_OK' }
  if (status === STATUS.NONE) return { css: 'result-fail', heading: '✗ FAIL', message: 'No certificate found for this ID.', code: 'NOT_FOUND' }
  if (status === STATUS.REVOKED) return { css: 'result-fail', heading: '✗ FAIL', message: 'This certificate has been revoked.', code: 'CERT_REVOKED' }
  return { css: 'result-warn', heading: '⚠ FAIL', message: 'Evidence does not match — possible counterfeit detected.', code: 'EVIDENCE_MISMATCH' }
}

function formatDate(unixTs) {
  if (!unixTs) return '—'
  return new Date(unixTs * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false)
  function copy() {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }
  return (
    <button className="copy-btn" onClick={copy} title="Copy to clipboard">
      {copied ? '✓' : '⎘'}
    </button>
  )
}

export default function VerifyResult({ result, certId }) {
  const { valid, status, issuer, owner, issuedAt, revokedAt } = result
  const verdict = getVerdict(valid, status)

  const etherscanBase = `https://sepolia.etherscan.io`

  return (
    <div className={`verify-result ${verdict.css}`}>
      <div className="verdict-heading">{verdict.heading}</div>
      <p className="verdict-message">{verdict.message}</p>
      <p className="verdict-code">Reason: {verdict.code}</p>

      {(valid || status !== STATUS.NONE) && (
        <div className="cert-meta">
          <dl>
            <dt>Issued by</dt>
            <dd>
              <span title={issuer}>{issuer.slice(0, 10)}…{issuer.slice(-6)}</span>
              <CopyBtn text={issuer} />
            </dd>
            {owner && owner !== ZERO_ADDR && (
              <>
                <dt>Current owner</dt>
                <dd>
                  <span title={owner}>{owner.slice(0, 10)}…{owner.slice(-6)}</span>
                  <CopyBtn text={owner} />
                </dd>
              </>
            )}
            <dt>Issued on</dt>
            <dd>{formatDate(issuedAt)}</dd>
            {status === STATUS.REVOKED && (
              <>
                <dt>Revoked on</dt>
                <dd>{formatDate(revokedAt)}</dd>
              </>
            )}
          </dl>

          <div className="verify-links">
            <a
              href={`${etherscanBase}/address/${CONTRACT_ADDRESS}`}
              target="_blank"
              rel="noreferrer"
              className="verify-etherscan-link"
            >
              View contract on Etherscan ↗
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
