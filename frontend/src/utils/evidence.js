import { ethers } from 'ethers'

export function computeCertId(serialNumber) {
  return ethers.keccak256(ethers.toUtf8Bytes(serialNumber.trim()))
}

// grade and year must be Number, not string — different types produce different hashes
export function computeSubjectHash({ serial, grade, cardName, year }) {
  const payload = JSON.stringify({
    serial: serial.trim(),
    grade: Number(grade),
    cardName: cardName.trim(),
    year: Number(year),
  })
  return ethers.keccak256(ethers.toUtf8Bytes(payload))
}

export async function hashFile(file) {
  const buf = await file.arrayBuffer()
  return ethers.keccak256(new Uint8Array(buf))
}

// Sort image hashes so the result is independent of upload order
export async function computeEvidenceBundleHash({ serial, grade, cardName, year, imageFiles }) {
  const imageHashes = await Promise.all(imageFiles.map(hashFile))
  imageHashes.sort()
  const payload = JSON.stringify({
    serial: serial.trim(),
    grade: Number(grade),
    cardName: cardName.trim(),
    year: Number(year),
    evidence: imageHashes,
  })
  return ethers.keccak256(ethers.toUtf8Bytes(payload))
}

export function buildQrPayload(certId, subjectHash) {
  return JSON.stringify({ certId, subjectHash })
}

export function parseQrPayload(raw) {
  try {
    const obj = JSON.parse(raw)
    if (!obj.certId || !obj.subjectHash) return null
    if (!/^0x[0-9a-f]{64}$/i.test(obj.certId)) return null
    if (!/^0x[0-9a-f]{64}$/i.test(obj.subjectHash)) return null
    return { certId: obj.certId, subjectHash: obj.subjectHash }
  } catch {
    return null
  }
}
