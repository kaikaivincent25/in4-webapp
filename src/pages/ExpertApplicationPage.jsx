import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, BadgeCheck, BriefcaseBusiness, Check, CheckCircle2, FileCheck2, LockKeyhole, MapPin, ShieldCheck, Sparkles, Upload, WalletCards } from 'lucide-react'
import { expertAPI, getApiError } from '../api/client'
import { useAuth } from '../context/auth-context'
import { validateFiles } from '../utils/fileValidation'
import '../styles/expert-application.css'

const initialForm = {
  profession: '',
  licenseNumber: '',
  licenseIssuer: '',
  bio: '',
  expertiseAreas: '',
  organization: '',
  location: '',
  languages: '',
  consultationMethods: '',
}

const journeySteps = [
  { number: '01', title: 'Your details', description: 'Tell us about your practice', icon: BriefcaseBusiness },
  { number: '02', title: 'Documents', description: 'Confirm your credentials', icon: FileCheck2 },
  { number: '03', title: 'Verification', description: 'Complete your application', icon: WalletCards },
]

function ApplicationJourney({ activeStep, complete }) {
  return <ol className="application-journey" aria-label="Application progress">
    {journeySteps.map(({ number, title, description, icon: Icon }, index) => {
      const step = index + 1
      const isComplete = complete || step < activeStep
      const isActive = !complete && step === activeStep
      return <li className={`journey-step${isComplete ? ' is-complete' : ''}${isActive ? ' is-active' : ''}`} key={number} aria-current={isActive ? 'step' : undefined}>
        <span className="journey-icon">{isComplete ? <Check size={17} /> : <Icon size={17} />}</span>
        <span className="journey-copy"><strong>{title}</strong><small>{description}</small></span>
        {index < journeySteps.length - 1 && <span className="journey-connector" aria-hidden="true" />}
      </li>
    })}
  </ol>
}

function TextField({ id, label, value, onChange, required = false, placeholder, type = 'text', autoComplete }) {
  return <label className="application-field" htmlFor={id}>
    <span>{label}{required && <span className="field-required" aria-hidden="true"> *</span>}</span>
    <input id={id} type={type} autoComplete={autoComplete} required={required} placeholder={placeholder} value={value} onChange={onChange} />
  </label>
}

export default function ExpertApplicationPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [documents, setDocuments] = useState([])
  const [status, setStatus] = useState(null)
  const [config, setConfig] = useState(null)
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!user) return
    Promise.all([
      expertAPI.getPaymentStatus().catch((err) => {
        if (err.response?.status !== 404) setError(getApiError(err))
        return null
      }),
      expertAPI.getPaymentConfig(),
    ]).then(([paymentStatus, paymentConfig]) => {
      setStatus(paymentStatus)
      setConfig(paymentConfig)
    }).catch((err) => setError(getApiError(err)))
  }, [user])

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }))

  const submitApplication = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const response = await expertAPI.apply(form)
      setStatus({ expert_id: response.expert_id, expert_status: 'awaiting_payment', documents_uploaded: 0 })
      setMessage(response.message)
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setBusy(false)
    }
  }

  const uploadDocuments = async () => {
    if (!status?.expert_id || !documents.length) return
    setBusy(true)
    setError('')
    try {
      for (const document of documents) await expertAPI.uploadDocument(status.expert_id, document)
      const updated = await expertAPI.getPaymentStatus()
      setStatus(updated)
      setDocuments([])
      setMessage('Verification documents uploaded.')
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setBusy(false)
    }
  }

  const selectDocuments = (event) => {
    const selected = Array.from(event.target.files || [])
    const validationError = validateFiles(selected, ['application/pdf', 'image/jpeg', 'image/png'])
    if (validationError) {
      setDocuments([])
      setError(validationError)
      event.target.value = ''
      return
    }
    setError('')
    setDocuments(selected)
  }

  const pay = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const response = await expertAPI.startPayment(status.expert_id, phone)
      setMessage(response.customer_message || 'M-Pesa request sent. Check your phone to approve it.')
      setStatus((current) => ({ ...current, payment_status: response.payment_status, amount: response.amount }))
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    if (!user || !status?.expert_id || !['initiating', 'pending'].includes(status.payment_status)) return undefined
    let active = true
    const pollStatus = async () => {
      try {
        const updated = await expertAPI.getPaymentStatus()
        if (!active) return
        setStatus(updated)
        if (updated.payment_status === 'paid' || updated.payment_status === 'failed') {
          setMessage(updated.customer_message || 'Payment status updated.')
        }
      } catch (err) {
        if (active) setError(getApiError(err))
      }
    }
    const interval = window.setInterval(pollStatus, 4000)
    return () => {
      active = false
      window.clearInterval(interval)
    }
  }, [user, status?.expert_id, status?.payment_status])

  const hasApplication = Boolean(status?.expert_id)
  const paymentComplete = status?.payment_status === 'paid'
  const activeStep = paymentComplete ? 3 : hasApplication && status?.documents_uploaded ? 3 : hasApplication ? 2 : 1

  return <section className="page-section application-page">
    <div className="application-shell">
      <header className="application-heading">
        <div>
          <span className="application-kicker"><Sparkles size={14} /> For professionals</span>
          <h1>Make your expertise matter.</h1>
          <p>Join a community where people find thoughtful, trusted guidance from professionals like you.</p>
        </div>
        <div className="application-trust"><span><ShieldCheck size={18} /></span><div><strong>Verified by IN4</strong><small>Your credentials stay private</small></div></div>
      </header>

      <ApplicationJourney activeStep={activeStep} complete={paymentComplete} />

      {!user ? <div className="application-login-card">
        <span className="application-login-icon"><LockKeyhole size={21} /></span>
        <div><h2>Your expert journey starts here</h2><p>Sign in to save your application and continue verification securely.</p></div>
        <button className="button" type="button" onClick={() => navigate('/login')}>Sign in to continue <ArrowRight size={16} /></button>
      </div> : <>
        {message && <p className="application-notice success-message" role="status"><CheckCircle2 size={18} />{message}</p>}
        {error && <p className="application-notice error-message" role="alert">{error}</p>}

        {!hasApplication ? <div className="application-layout">
          <form className="application-form" onSubmit={submitApplication}>
            <div className="application-card-heading">
              <span className="application-card-icon"><BriefcaseBusiness size={19} /></span>
              <div><h2>Tell us about your practice</h2><p>Share the details people need to find and trust you.</p></div>
            </div>
            <div className="application-fields">
              <TextField id="profession" label="Profession" required placeholder="e.g. Clinical psychologist" value={form.profession} onChange={update('profession')} />
              <TextField id="license-number" label="License or registration number" required placeholder="Your professional ID" value={form.licenseNumber} onChange={update('licenseNumber')} />
              <TextField id="license-issuer" label="Licensing body" required placeholder="e.g. Professional association" value={form.licenseIssuer} onChange={update('licenseIssuer')} />
              <TextField id="organization" label="Organization" placeholder="Where you work (optional)" value={form.organization} onChange={update('organization')} />
              <TextField id="location" label="Location" placeholder="City or region" value={form.location} onChange={update('location')} />
              <TextField id="languages" label="Languages" placeholder="e.g. English, Kiswahili" value={form.languages} onChange={update('languages')} />
              <TextField id="consultation-methods" label="Consultation options" placeholder="e.g. Online, in person" value={form.consultationMethods} onChange={update('consultationMethods')} />
              <TextField id="expertise-areas" label="Areas of expertise" placeholder="What can you help with?" value={form.expertiseAreas} onChange={update('expertiseAreas')} />
              <label className="application-field application-field-wide" htmlFor="professional-bio">
                <span>Professional introduction<span className="field-required" aria-hidden="true"> *</span></span>
                <textarea id="professional-bio" required rows="5" placeholder="Introduce yourself, your experience, and how you support the people you work with." value={form.bio} onChange={update('bio')} />
                <small>A warm, clear introduction helps people know if you’re the right fit.</small>
              </label>
            </div>
            <div className="application-form-footer">
              <span><LockKeyhole size={14} /> Your details are shared only as part of your expert profile.</span>
              <button className="button" disabled={busy}>{busy ? 'Saving your details…' : <>Save and continue <ArrowRight size={16} /></>}</button>
            </div>
          </form>

          <aside className="application-side-card">
            <span className="application-side-mark"><BadgeCheck size={20} /></span>
            <h2>A trusted space for real expertise.</h2>
            <p>IN4 helps people connect with professionals they can feel confident turning to.</p>
            <ul>
              <li><CheckCircle2 size={17} /> Verified credentials</li>
              <li><CheckCircle2 size={17} /> Your own expert profile</li>
              <li><CheckCircle2 size={17} /> A community built on trust</li>
            </ul>
            <div className="application-side-note"><MapPin size={16} /><span>Built for professionals and communities across Kenya.</span></div>
          </aside>
        </div> : <div className="application-steps">
          {paymentComplete && <div className="application-complete-card">
            <span><CheckCircle2 size={23} /></span><div><h2>Verification fee received</h2><p>Your application is ready for IN4 review. We’ll keep you updated as it progresses.</p></div>
          </div>}
          <section className={`application-step${status.documents_uploaded ? ' step-complete' : ''}`}>
            <span className="step-number">{status.documents_uploaded ? <Check size={17} /> : '01'}</span>
            <div className="application-step-content">
              <span className="step-kicker">CREDENTIALS</span><h2>Upload supporting documents</h2>
              <p>Upload a clear photo or scan of your professional license. PDF, JPG, or PNG, up to 10 MB per file.</p>
              <label className="document-picker" htmlFor="verification-documents">
                <span className="document-picker-icon"><Upload size={19} /></span>
                <span><strong>{documents.length ? `${documents.length} file${documents.length === 1 ? '' : 's'} selected` : 'Choose your documents'}</strong><small>Browse files from your device</small></span>
                <span className="document-picker-action">Browse</span>
                <input id="verification-documents" type="file" accept="application/pdf,image/jpeg,image/png" multiple onChange={selectDocuments} />
              </label>
              {documents.length > 0 && <ul className="selected-documents">{documents.map((document) => <li key={`${document.name}-${document.lastModified}`}><FileCheck2 size={16} /><span>{document.name}</span><small>{(document.size / (1024 * 1024)).toFixed(1)} MB</small></li>)}</ul>}
              <div className="step-footer"><span className="status-line">{status.documents_uploaded || 0} document{status.documents_uploaded === 1 ? '' : 's'} uploaded</span>
                {documents.length > 0 && <button className="button" type="button" onClick={uploadDocuments} disabled={busy}>{busy ? 'Uploading…' : 'Upload documents'}</button>}
              </div>
            </div>
          </section>

          <section className={`application-step${paymentComplete ? ' step-complete' : ''}`}>
            <span className="step-number">{paymentComplete ? <Check size={17} /> : '02'}</span>
            <div className="application-step-content">
              <span className="step-kicker">VERIFICATION</span><h2>Complete your verification</h2>
              <p>Once your documents are uploaded, pay the one-time verification fee using M-Pesa.</p>
              <div className="verification-fee">
                <span className="fee-icon"><WalletCards size={19} /></span>
                <span><small>One-time verification fee</small><strong>{config?.available ? `${config.amount} ${config.currency}` : 'M-Pesa unavailable'}</strong></span>
              </div>
              <form className="payment-form" onSubmit={pay}>
                <label className="application-field" htmlFor="mpesa-phone"><span>M-Pesa phone number</span>
                  <input id="mpesa-phone" required type="tel" autoComplete="tel" maxLength="16" placeholder="e.g. 0712 345 678" value={phone} onChange={(event) => setPhone(event.target.value)} />
                </label>
                <button className="button" disabled={busy || !config?.available || !status.documents_uploaded || paymentComplete}>{busy ? 'Sending request…' : paymentComplete ? 'Payment complete' : 'Pay with M-Pesa'} <ArrowRight size={16} /></button>
              </form>
              {!config?.available && <p className="payment-help">Payments are not available right now. Please try again later.</p>}
              {!status.documents_uploaded && <p className="payment-help">Upload at least one document to continue.</p>}
              {status.payment_status && <p className="status-line">Payment status: <strong>{status.payment_status}</strong>{['initiating', 'pending'].includes(status.payment_status) ? ' — approve the prompt on your phone' : ''}</p>}
            </div>
          </section>
          <div className="application-privacy-note"><LockKeyhole size={15} /><span>Your verification documents are private and only visible to the IN4 review team.</span></div>
        </div>}
      </>}
    </div>
  </section>
}
