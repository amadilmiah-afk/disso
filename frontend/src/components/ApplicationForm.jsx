import { useState } from 'react'
import { validateApplication } from '../utils/validators'
import ImageUploader from './ImageUploader'
import { useWallet } from '../hooks/useWallet'

const STEPS = ['Card details', 'Evidence photos', 'Ownership', 'Review']

const EMPTY_FORM = {
  serial: '',
  cardName: '',
  grade: '',
  year: '',
  gradingCompany: 'PSA',
  notes: '',
  ownerAddress: '',
}

export default function ApplicationForm({ defaultWallet = '', onSubmit, submitting }) {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({ ...EMPTY_FORM, ownerAddress: defaultWallet })
  const { account, connect, connecting } = useWallet()
  const [files, setFiles] = useState([])
  const [errors, setErrors] = useState({})

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }))
  }

  function validateStep() {
    if (step === 0) {
      const localErrors = {}
      if (!form.serial.trim()) localErrors.serial = 'Required'
      if (!form.cardName.trim()) localErrors.cardName = 'Required'
      if (!form.grade) localErrors.grade = 'Required'
      if (!form.year) localErrors.year = 'Required'
      setErrors(localErrors)
      return Object.keys(localErrors).length === 0
    }
    if (step === 1) {
      if (files.length < 3) {
        setErrors({ files: 'Upload at least 3 photos' })
        return false
      }
      return true
    }
    if (step === 2) {
      if (!form.ownerAddress.trim()) {
        setErrors({ ownerAddress: 'Required' })
        return false
      }
      return true
    }
    return true
  }

  function next() {
    if (validateStep()) setStep((s) => Math.min(s + 1, STEPS.length - 1))
  }

  function back() {
    setStep((s) => Math.max(s - 1, 0))
  }

  async function handleFinalSubmit() {
    const candidate = {
      serial: form.serial,
      cardName: form.cardName,
      grade: Number(form.grade),
      year: Number(form.year),
      gradingCompany: form.gradingCompany,
      notes: form.notes,
      ownerAddress: form.ownerAddress.trim(),
    }
    const result = validateApplication(candidate)
    if (!result.ok) {
      setErrors(result.errors)
      // Jump back to the earliest step with an error
      if (result.errors.serial || result.errors.cardName || result.errors.grade || result.errors.year) {
        setStep(0)
      } else if (result.errors.ownerAddress) {
        setStep(2)
      }
      return
    }

    try {
      await onSubmit({ ...result.data, files })
    } catch (e) {
      setErrors({ submit: e.message || 'Submission failed' })
    }
  }

  return (
    <div className="card application-form">
      <ol className="stepper">
        {STEPS.map((label, idx) => (
          <li
            key={label}
            className={idx === step ? 'active' : idx < step ? 'done' : ''}
          >
            <span className="step-num">{idx + 1}</span>
            <span className="step-label">{label}</span>
          </li>
        ))}
      </ol>

      {step === 0 && (
        <section className="step">
          <h3>Card details</h3>
          <label>
            PSA / Grading Serial Number
            <input
              value={form.serial}
              onChange={(e) => update('serial', e.target.value)}
              placeholder="e.g. 71823900"
              autoComplete="off"
              required
            />
            {errors.serial && <span className="field-error">{errors.serial}</span>}
          </label>

          <label>
            Card name
            <input
              value={form.cardName}
              onChange={(e) => update('cardName', e.target.value)}
              placeholder="e.g. Charizard Holo 1st Edition"
              autoComplete="off"
              required
            />
            {errors.cardName && <span className="field-error">{errors.cardName}</span>}
          </label>

          <div className="form-row">
            <label>
              Grade
              <input
                type="number"
                min="1"
                max="10"
                step="0.5"
                value={form.grade}
                onChange={(e) => update('grade', e.target.value)}
                required
              />
              {errors.grade && <span className="field-error">{errors.grade}</span>}
            </label>
            <label>
              Year
              <input
                type="number"
                min="1900"
                max="2099"
                value={form.year}
                onChange={(e) => update('year', e.target.value)}
                required
              />
              {errors.year && <span className="field-error">{errors.year}</span>}
            </label>
          </div>

          <label>
            Grading company
            <select
              value={form.gradingCompany}
              onChange={(e) => update('gradingCompany', e.target.value)}
            >
              <option value="PSA">PSA</option>
              <option value="BGS">Beckett (BGS)</option>
              <option value="CGC">CGC</option>
              <option value="SGC">SGC</option>
              <option value="Other">Other</option>
            </select>
          </label>
        </section>
      )}

      {step === 1 && (
        <section className="step">
          <h3>Evidence photos</h3>
          <p className="step-hint">
            Upload clear photos of the card in its slab. Include the front, back,
            any notable corners or edges, and a close-up of the PSA label.
          </p>
          <ImageUploader files={files} onChange={setFiles} />
          {errors.files && <p className="msg-error">{errors.files}</p>}
        </section>
      )}

      {step === 2 && (
        <section className="step">
          <h3>Ownership</h3>
          <p className="step-hint">
            The certificate will be issued to the wallet below. You'll need this
            wallet to later transfer the card when you sell it.
          </p>
          <label>
            Your Ethereum wallet address
            <input
              value={form.ownerAddress}
              onChange={(e) => update('ownerAddress', e.target.value)}
              placeholder="0x…"
              spellCheck={false}
              autoComplete="off"
              required
            />
            {errors.ownerAddress && (
              <span className="field-error">{errors.ownerAddress}</span>
            )}
          </label>
          {!form.ownerAddress && (
            <button
              type="button"
              className="btn-secondary"
              style={{ marginTop: '-0.25rem', marginBottom: '0.75rem' }}
              onClick={async () => {
                if (account) {
                  update('ownerAddress', account)
                } else {
                  await connect()
                  if (account) update('ownerAddress', account)
                }
              }}
              disabled={connecting}
            >
              {connecting ? 'Connecting…' : account ? 'Use connected wallet' : 'Connect MetaMask'}
            </button>
          )}

          <label>
            Notes for the reviewer <span className="muted">(optional)</span>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => update('notes', e.target.value)}
              placeholder="Anything we should know? Custom label? Sub-grades?"
            />
          </label>
        </section>
      )}

      {step === 3 && (
        <section className="step">
          <h3>Review and submit</h3>
          <dl className="review-list">
            <dt>Serial</dt><dd>{form.serial}</dd>
            <dt>Card</dt><dd>{form.cardName}</dd>
            <dt>Grade / Year</dt><dd>{form.grade} / {form.year}</dd>
            <dt>Company</dt><dd>{form.gradingCompany}</dd>
            <dt>Photos</dt><dd>{files.length} attached</dd>
            <dt>Wallet</dt>
            <dd className="mono">{form.ownerAddress || '—'}</dd>
            {form.notes && (<><dt>Notes</dt><dd>{form.notes}</dd></>)}
          </dl>
          {errors.submit && <p className="msg-error">{errors.submit}</p>}
        </section>
      )}

      <div className="form-nav">
        {step > 0 && (
          <button type="button" className="btn-secondary" onClick={back} disabled={submitting}>
            Back
          </button>
        )}
        {step < STEPS.length - 1 && (
          <button type="button" className="btn-primary" onClick={next}>
            Next
          </button>
        )}
        {step === STEPS.length - 1 && (
          <button
            type="button"
            className="btn-primary"
            onClick={handleFinalSubmit}
            disabled={submitting}
          >
            {submitting ? 'Submitting…' : 'Submit application'}
          </button>
        )}
      </div>
    </div>
  )
}
