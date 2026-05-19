export default function PrivacyPage() {
  return (
    <div className="page legal-page">
      <h2>Privacy Policy</h2>
      <p className="muted">Last updated: April 2026</p>

      <section>
        <h3>1. What we collect</h3>
        <ul>
          <li>
            <strong>Account data:</strong> email address and display name when you sign up.
          </li>
          <li>
            <strong>Application data:</strong> card details (name, serial, grade, year),
            photos of the card slab, your Ethereum wallet address, and any notes you add.
          </li>
          <li>
            <strong>Usage data:</strong> standard server-side logs (IP address, browser
            user agent, page visits) retained for 30 days.
          </li>
        </ul>
      </section>

      <section>
        <h3>2. How we use it</h3>
        <ul>
          <li>To verify your application and issue a certificate.</li>
          <li>To let you view your own certificates and transfer history.</li>
          <li>To send transactional emails (application status updates).</li>
        </ul>
        <p>We do not sell or share your data with third parties for marketing.</p>
      </section>

      <section>
        <h3>3. On-chain data</h3>
        <p>
          Certificate IDs and subject hashes are written to the public Ethereum Sepolia
          blockchain and are permanently public. We do not publish your email or personal
          details on-chain — only cryptographic hashes derived from your card details.
        </p>
      </section>

      <section>
        <h3>4. Data storage</h3>
        <p>
          Account and application data is stored in Supabase (hosted on AWS in the EU).
          Evidence photos are stored in Supabase Storage. Both are protected by TLS in
          transit and at-rest encryption.
        </p>
      </section>

      <section>
        <h3>5. Your rights (UK GDPR)</h3>
        <p>
          You have the right to access, correct, or delete your personal data. To request
          account deletion (which removes your profile, applications, and uploaded photos),
          contact us via the project repository. Note that on-chain data cannot be
          deleted due to the immutable nature of blockchains.
        </p>
      </section>

      <section>
        <h3>6. Cookies</h3>
        <p>
          We use a single session cookie (set by Supabase Auth) to keep you signed in.
          No tracking or advertising cookies are used.
        </p>
      </section>
    </div>
  )
}
