import { useState, useEffect } from 'react'
import { ethers } from 'ethers'
import { SEPOLIA_CHAIN_ID } from '../utils/config'

export function useWallet() {
  const [account, setAccount] = useState(null)
  const [provider, setProvider] = useState(null)
  const [signer, setSigner] = useState(null)
  const [connecting, setConnecting] = useState(false)
  const [error, setError] = useState(null) // 'no-metamask' | 'wrong-network' | 'rejected' | 'connect-failed'

  useEffect(() => {
    if (!window.ethereum) {
      setError('no-metamask')
      return
    }

    window.ethereum
      .request({ method: 'eth_accounts' })
      .then((accounts) => { if (accounts.length > 0) _setup(accounts[0]) })
      .catch(() => {})

    const onAccountsChanged = (accounts) => {
      if (accounts.length === 0) {
        setAccount(null); setSigner(null); setProvider(null)
      } else {
        _setup(accounts[0])
      }
    }

    // MetaMask recommends a full reload on chain change rather than trying to re-init
    const onChainChanged = () => window.location.reload()

    window.ethereum.on('accountsChanged', onAccountsChanged)
    window.ethereum.on('chainChanged', onChainChanged)

    return () => {
      window.ethereum.removeListener('accountsChanged', onAccountsChanged)
      window.ethereum.removeListener('chainChanged', onChainChanged)
    }
  }, [])

  async function _setup(address) {
    try {
      const p = new ethers.BrowserProvider(window.ethereum)
      const network = await p.getNetwork()
      if (Number(network.chainId) !== SEPOLIA_CHAIN_ID) {
        setError('wrong-network')
        return
      }
      const s = await p.getSigner()
      setProvider(p)
      setSigner(s)
      setAccount(address)
      setError(null)
    } catch {
      setError('connect-failed')
    }
  }

  async function connect() {
    if (!window.ethereum) { setError('no-metamask'); return }
    setConnecting(true)
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })
      await _setup(accounts[0])
    } catch (e) {
      setError(e.code === 4001 ? 'rejected' : 'connect-failed')
    } finally {
      setConnecting(false)
    }
  }

  return { account, provider, signer, connecting, error, connect }
}
