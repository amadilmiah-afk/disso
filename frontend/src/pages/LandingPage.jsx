import { Link } from 'react-router-dom'

const FEATURES = [
  {
    icon: '🔍',
    title: 'Tamper-proof verification',
    body: 'Every certificate is anchored to the Ethereum blockchain. Anyone can verify a card in seconds by scanning its QR code — no account needed.',
  },
  {
    icon: '📸',
    title: 'Evidence-locked certificates',
    body: 'Your photos are hashed and committed on-chain alongside the grade metadata. If evidence is swapped after issuance, the hash won\'t match.',
  },
  {
    icon: '🔄',
    title: 'On-chain ownership transfer',
    body: 'Selling your card? Transfer the certificate to the buyer\'s wallet in one MetaMask transaction. The QR stays the same; the owner updates on-chain.',
  },
  {
    icon: '📱',
    title: 'PWA — no app store needed',
    body: 'Install directly from your browser on iOS or Android. Tap "Add to Home Screen" for a native-like experience, updates included.',
  },
]

const STEPS = [
  { num: '1', title: 'Submit application', body: 'Fill in your card details, upload 3–6 evidence photos, and enter your wallet address.' },
  { num: '2', title: 'Admin review', body: 'Our team reviews the physical card evidence against your grading certificate.' },
  { num: '3', title: 'Certificate issued on-chain', body: 'Once approved, the certificate is issued to your wallet via a signed Ethereum transaction.' },
  { num: '4', title: 'Verify anywhere', body: 'Share the QR code with any buyer. They scan it on the public verifier — no account required.' },
]

export default function LandingPage() {
  return (
    <div className="landing-page">
      {/* Full-width hero — sits outside the max-width container */}
      <section className="hero">
        <div className="hero-inner">
          <span className="hero-badge">Blockchain-verified</span>
          <h1>Certificates for graded trading cards.</h1>
          <p className="hero-sub">
            CardCert anchors your PSA, BGS, or CGC grade to the Ethereum blockchain
            so any buyer can verify authenticity in seconds — without trusting a middleman.
          </p>
          <div className="hero-cta">
            <Link to="/apply" className="btn-primary btn-lg">Apply for certification</Link>
            <Link to="/verify" className="btn-secondary btn-lg">Verify a card</Link>
          </div>
        </div>
      </section>

      {/* Constrained content below */}
      <div className="landing">
        <section className="features">
          <h2>Why CardCert?</h2>
          <div className="feature-grid">
            {FEATURES.map((f) => (
              <div key={f.title} className="feature-card">
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="how-it-works">
          <h2>How it works</h2>
          <ol className="steps-list">
            {STEPS.map((s) => (
              <li key={s.num} className="step-item">
                <span className="step-badge">{s.num}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="landing-cta">
          <h2>Ready to certify your collection?</h2>
          <p>
            Applications are free during our Sepolia testnet phase.
            <br />
            Mainnet launch for real cards coming soon.
          </p>
          <Link to="/apply" className="btn-primary btn-lg">Get started</Link>
        </section>
      </div>
    </div>
  )
}
