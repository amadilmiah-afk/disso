export default function TermsPage() {
  return (
    <div className="page legal-page">
      <h2>Terms of Service</h2>
      <p className="muted">Last updated: April 2026</p>

      <section>
        <h3>1. About this service</h3>
        <p>
          CardCert (&quot;the Service&quot;) is an academic dissertation project that issues
          blockchain-based certificates for graded trading cards on the Ethereum Sepolia
          testnet. It is provided for educational and research purposes only and does not
          constitute a commercial grading, authentication, or financial service.
        </p>
      </section>

      <section>
        <h3>2. No warranty</h3>
        <p>
          The Service is provided &quot;as is&quot; without warranty of any kind. Certificates
          issued on Sepolia testnet have no monetary value and may be reset or revoked at
          any time as part of research activities. Do not rely on them for real-world
          transactions.
        </p>
      </section>

      <section>
        <h3>3. User responsibilities</h3>
        <p>
          You are responsible for the accuracy of the evidence you upload and the card
          details you provide. Submitting fraudulent or misleading evidence is a misuse
          of the Service and may result in application rejection and account suspension.
        </p>
      </section>

      <section>
        <h3>4. Intellectual property</h3>
        <p>
          You retain ownership of the photos you upload. By uploading them you grant the
          Service a limited licence to store and display them to reviewers for the purpose
          of certificate issuance.
        </p>
      </section>

      <section>
        <h3>5. Blockchain transactions</h3>
        <p>
          On-chain operations require gas fees paid in Sepolia test ETH (no real value).
          The admin signs issuance transactions; ownership transfers are signed by the
          certificate holder. All transactions are permanent and public on the Sepolia
          blockchain.
        </p>
      </section>

      <section>
        <h3>6. Changes to these terms</h3>
        <p>
          These terms may be updated at any time. Continued use of the Service after
          changes are posted constitutes acceptance of the revised terms.
        </p>
      </section>

      <section>
        <h3>7. Contact</h3>
        <p>
          For questions, contact the project author via the GitHub repository linked in
          the footer.
        </p>
      </section>
    </div>
  )
}
