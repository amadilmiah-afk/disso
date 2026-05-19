import { useEffect, useState } from 'react'

// beforeinstallprompt is Chrome/Android only; iOS needs a manual share-sheet tip
export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [showIosTip, setShowIosTip] = useState(false)
  const [dismissed, setDismissed] = useState(
    () => localStorage.getItem('pwa-prompt-dismissed') === '1'
  )

  useEffect(() => {
    if (dismissed) return

    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent)
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches

    if (isStandalone) return

    if (isIos) {
      const timer = setTimeout(() => setShowIosTip(true), 5000)
      return () => clearTimeout(timer)
    }

    function onPrompt(e) {
      e.preventDefault()
      setDeferredPrompt(e)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    return () => window.removeEventListener('beforeinstallprompt', onPrompt)
  }, [dismissed])

  function dismiss() {
    localStorage.setItem('pwa-prompt-dismissed', '1')
    setDismissed(true)
    setDeferredPrompt(null)
    setShowIosTip(false)
  }

  async function install() {
    if (!deferredPrompt) return
    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    if (outcome === 'accepted') dismiss()
    else setDeferredPrompt(null)
  }

  if (dismissed) return null

  if (deferredPrompt) {
    return (
      <div className="install-banner">
        <span>Install CardCert for quick access from your home screen.</span>
        <div className="install-banner-actions">
          <button type="button" className="btn-primary" onClick={install}>Install</button>
          <button type="button" className="btn-icon" onClick={dismiss} aria-label="Dismiss">×</button>
        </div>
      </div>
    )
  }

  if (showIosTip) {
    return (
      <div className="install-banner">
        <span>
          Tap <strong>Share</strong> then <strong>Add to Home Screen</strong> to install CardCert.
        </span>
        <button type="button" className="btn-icon" onClick={dismiss} aria-label="Dismiss">×</button>
      </div>
    )
  }

  return null
}
