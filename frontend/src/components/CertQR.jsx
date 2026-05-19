import { useRef } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import { buildQrPayload } from '../utils/evidence'

export default function CertQR({ certId, subjectHash }) {
  const payload = buildQrPayload(certId, subjectHash)
  const canvasRef = useRef(null)

  function handleDownload() {
    const canvas = canvasRef.current?.querySelector('canvas')
    if (!canvas) return
    const url = canvas.toDataURL('image/png')
    const a = document.createElement('a')
    a.href = url
    a.download = `cardcert-${certId.slice(0, 10)}.png`
    a.click()
  }

  return (
    <div className="cert-qr">
      <p>Certificate QR Code</p>
      <div ref={canvasRef}>
        {/* level="H" for high error correction — important for printed stickers */}
        <QRCodeCanvas value={payload} size={220} level="H" />
      </div>
      <button type="button" className="btn-secondary" onClick={handleDownload}>
        Download QR
      </button>
      <details>
        <summary>Show raw payload</summary>
        <pre className="qr-payload">
          {JSON.stringify(JSON.parse(payload), null, 2)}
        </pre>
      </details>
    </div>
  )
}
