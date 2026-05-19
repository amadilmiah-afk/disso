export default function WalletBar({ account, connecting, error, onConnect }) {
  if (error === 'no-metamask') {
    return (
      <div className="wallet-bar error">
        <span>MetaMask not detected. Please install the MetaMask browser extension.</span>
      </div>
    )
  }

  if (error === 'wrong-network') {
    return (
      <div className="wallet-bar warn">
        <span>Wrong network — please switch MetaMask to <strong>Sepolia</strong> testnet.</span>
      </div>
    )
  }

  if (error === 'rejected') {
    return (
      <div className="wallet-bar">
        <span>Connection rejected.</span>
        <button onClick={onConnect}>Try Again</button>
      </div>
    )
  }

  if (!account) {
    return (
      <div className="wallet-bar">
        <span>Connect your wallet to use the admin dashboard.</span>
        <button onClick={onConnect} disabled={connecting}>
          {connecting ? 'Connecting...' : 'Connect Wallet'}
        </button>
      </div>
    )
  }

  return (
    <div className="wallet-bar connected">
      <span>
        Connected: <strong>{account.slice(0, 6)}…{account.slice(-4)}</strong>
      </span>
    </div>
  )
}
