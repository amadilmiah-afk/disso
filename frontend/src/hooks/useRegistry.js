import { useMemo } from 'react'
import { ethers } from 'ethers'
import ABI from '../abi/CertificateRegistry.json'
import { CONTRACT_ADDRESS } from '../utils/config'

export function useRegistry(signerOrProvider) {
  const contract = useMemo(() => {
    if (!signerOrProvider || !CONTRACT_ADDRESS) return null
    return new ethers.Contract(CONTRACT_ADDRESS, ABI, signerOrProvider)
  }, [signerOrProvider])

  async function issueCertificate(certId, subjectHash, initialOwner) {
    if (!contract) throw new Error('Contract not initialised')
    const tx = await contract.issue(certId, subjectHash, initialOwner)
    return tx.wait()
  }

  async function revokeCertificate(certId) {
    if (!contract) throw new Error('Contract not initialised')
    const tx = await contract.revoke(certId)
    return tx.wait()
  }

  async function transferCertificate(certId, newOwner) {
    if (!contract) throw new Error('Contract not initialised')
    const tx = await contract.transfer(certId, newOwner)
    return tx.wait()
  }

  async function verifyCertificate(certId, subjectHash) {
    if (!contract) throw new Error('Contract not initialised')
    return contract.verify(certId, subjectHash)
  }

  async function getCertificate(certId) {
    if (!contract) throw new Error('Contract not initialised')
    return contract.getCertificate(certId)
  }

  async function checkIsIssuer(address) {
    if (!contract) return false
    const role = await contract.ISSUER_ROLE()
    return contract.hasRole(role, address)
  }

  // Returns full on-chain provenance: issuance + all transfers, sorted by block
  async function getTransferHistory(certId) {
    if (!contract) throw new Error('Contract not initialised')

    const [issuedEvents, transferEvents] = await Promise.all([
      contract.queryFilter(contract.filters.CertificateIssued(certId)),
      contract.queryFilter(contract.filters.CertificateTransferred(certId)),
    ])

    const issued = issuedEvents.map((e) => ({
      type: 'issued',
      from: e.args.issuer,
      to: e.args.initialOwner,
      at: Number(e.args.issuedAt),
      txHash: e.transactionHash,
      blockNumber: e.blockNumber,
    }))

    const transfers = transferEvents.map((e) => ({
      type: 'transfer',
      from: e.args.from,
      to: e.args.to,
      at: Number(e.args.at),
      txHash: e.transactionHash,
      blockNumber: e.blockNumber,
    }))

    return [...issued, ...transfers].sort((a, b) => a.blockNumber - b.blockNumber)
  }

  return {
    contract,
    issueCertificate,
    revokeCertificate,
    transferCertificate,
    verifyCertificate,
    getCertificate,
    checkIsIssuer,
    getTransferHistory,
  }
}
