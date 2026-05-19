import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useApplications } from '../hooks/useApplications'
import { useStorage } from '../hooks/useStorage'
import ApplicationForm from '../components/ApplicationForm'

export default function ApplyPage() {
  const { user, profile, updateProfile } = useAuth()
  const { createApplication } = useApplications({ scope: 'mine' })
  const { uploadFiles, progress } = useStorage('evidence')
  const navigate = useNavigate()

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit({ serial, cardName, grade, year, gradingCompany, notes, ownerAddress, files }) {
    setSubmitting(true)
    setError(null)
    try {
      const paths = await uploadFiles(files, user.id)

      const app = await createApplication({
        serial,
        cardName,
        grade,
        year,
        gradingCompany,
        notes,
        ownerAddress,
        evidencePaths: paths,
      })

      if (profile && profile.wallet_address !== ownerAddress) {
        try {
          await updateProfile({ wallet_address: ownerAddress })
        } catch {
          /* non-fatal — the application itself is already saved */
        }
      }

      navigate(`/my-cards/${app.id}`, { replace: true })
    } catch (e) {
      setError(e.message || 'Could not submit application')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page apply-page" style={{ maxWidth: 960 }}>
      <header className="page-head">
        <h2>New application</h2>
        <p>Submit your graded card for on-chain certification.</p>
      </header>

      <div className="apply-layout">
        <div className="apply-form-col">
          <ApplicationForm
            defaultWallet={profile?.wallet_address || ''}
            onSubmit={handleSubmit}
            submitting={submitting}
          />
          {progress && (
            <p className="msg-loading">Uploading photos… {progress.uploaded}/{progress.total}</p>
          )}
          {error && <p className="msg-error">{error}</p>}
        </div>

        <aside className="apply-info-col">
          <div className="card apply-info-card">
            <h3>What happens next?</h3>
            <ol className="apply-steps">
              <li>
                <strong>Submit your application</strong>
                <p>Fill in your card details and upload clear photos of the slab.</p>
              </li>
              <li>
                <strong>Admin review</strong>
                <p>We verify your evidence against the grading certificate. Usually within 24 hours.</p>
              </li>
              <li>
                <strong>Certificate issued on-chain</strong>
                <p>Once approved, your certificate is anchored to Ethereum. You'll receive a QR code to share with buyers.</p>
              </li>
            </ol>
          </div>

          <div className="card apply-info-card">
            <h3>Photo guidelines</h3>
            <ul className="photo-tips">
              <li>Front and back of the slab</li>
              <li>Close-up of the PSA/BGS label</li>
              <li>Any notable corners or edges</li>
              <li>Minimum 3 photos, up to 8</li>
              <li>Good lighting — avoid glare</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  )
}
