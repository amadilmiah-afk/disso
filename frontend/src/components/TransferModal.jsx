import { useState } from 'react'
import { ethers } from 'ethers'

export default function TransferModal({ certId, onTransfer, onClose, busy }) {
  const [recipient, setRecipient] = useState('')
  const [localError, setLocalError] = useState(null)

  function handleSubmit(e) {
    e.preventDefault()
    setLocalError(null)
    const addr = recipient.trim()
    if (!ethers.isAddress(addr)) {
      setLocalError('Not a valid Ethereum address.')
      return
    }
    onTransfer(certId, addr)
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose}>×</button>
        <h3>Transfer ownership</h3>
        <p>
          Enter the recipient's Ethereum wallet address. They will become the
          on-chain owner of this certificate. This action is permanent.
        </p>
        <form onSubmit={handleSubmit}>
          <label>
            Recipient wallet address
            <input
              type="text"
              value={recipient}
              onChange={(e) => { setRecipient(e.target.value); setLocalError(null) }}
              placeholder="0x…"
              spellCheck={false}
              autoComplete="off"
              required
            />
          </label>
          {localError && <p className="msg-error">{localError}</p>}
          <div className="modal-actions">
            <button type="submit" className="btn-primary" disabled={busy}>
              {busy ? 'Confirm in MetaMask…' : 'Transfer'}
            </button>
            <button type="button" className="btn-secondary" onClick={onClose} disabled={busy}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
