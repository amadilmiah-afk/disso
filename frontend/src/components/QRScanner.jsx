import { useEffect, useRef, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'

const READER_ID = 'qr-reader-div'

export default function QRScanner({ onScan }) {
  const scannerRef = useRef(null)
  const [active, setActive] = useState(false)
  const [camError, setCamError] = useState(null)

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {})
        scannerRef.current = null
      }
    }
  }, [])

  async function startScanner() {
    setCamError(null)
    const scanner = new Html5Qrcode(READER_ID)
    scannerRef.current = scanner

    try {
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: 260 },
        (decodedText) => { onScan(decodedText); stopScanner() },
        () => {} // per-frame decode noise — safe to swallow
      )
      setActive(true)
    } catch {
      setCamError('Camera access denied. Please allow camera permissions and try again.')
      scannerRef.current = null
    }
  }

  async function stopScanner() {
    if (!scannerRef.current) return
    try {
      await scannerRef.current.stop()
      scannerRef.current.clear()
    } catch {
      // may already be stopped
    }
    scannerRef.current = null
    setActive(false)
  }

  return (
    <div className="card qr-wrap">
      <div id={READER_ID} />

      {camError && <p className="msg-error">{camError}</p>}

      {!active ? (
        <button className="btn-primary" onClick={startScanner}>Start Camera</button>
      ) : (
        <button className="btn-outline" onClick={stopScanner}>Stop Camera</button>
      )}

      {!active && !camError && (
        <p style={{ color: 'var(--muted)', fontSize: '0.85rem', textAlign: 'center' }}>
          Point the camera at the certificate QR code on the card slab.
        </p>
      )}
    </div>
  )
}
