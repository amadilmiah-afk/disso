import { useState, useEffect } from 'react'
import { useWallet } from '../hooks/useWallet'
import { useRegistry } from '../hooks/useRegistry'
import WalletBar from '../components/WalletBar'
import IssueForm from '../components/IssueForm'
import RevokeForm from '../components/RevokeForm'

export default function AdminPage() {
  const { account, signer, connecting, error, connect } = useWallet()
  const { issueCertificate, revokeCertificate, checkIsIssuer } = useRegistry(signer)

  // null = not checked yet, false = no permission, true = authorised
  const [isIssuer, setIsIssuer] = useState(null)

  useEffect(() => {
    if (!account || !signer) {
      setIsIssuer(null)
      return
    }
    checkIsIssuer(account)
      .then(setIsIssuer)
      .catch(() => setIsIssuer(false))
  }, [account, signer])

  return (
    <div className="page admin-page">
      <h2>Admin Dashboard</h2>

      <WalletBar
        account={account}
        connecting={connecting}
        error={error}
        onConnect={connect}
      />

      {account && isIssuer === null && (
        <p className="msg-loading">Checking permissions…</p>
      )}

      {account && isIssuer === false && (
        <div className="access-denied">
          <strong>Access denied.</strong>
          <p style={{ marginTop: '0.4rem' }}>
            The connected wallet ({account.slice(0, 10)}…) does not have the{' '}
            <code>ISSUER_ROLE</code> on this contract. Ask the contract admin to
            grant it.
          </p>
        </div>
      )}

      {account && isIssuer === true && (
        <>
          <IssueForm onIssue={issueCertificate} />
          <RevokeForm onRevoke={revokeCertificate} />
        </>
      )}
    </div>
  )
}
