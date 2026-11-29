import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { expertAPI, getApiError } from '../api/client'
import { useAuth } from '../context/auth-context'
import { validateFiles } from '../utils/fileValidation'
import '../styles/expert-application.css'

export default function ExpertApplicationPage() {
  const { user } = useAuth(); const navigate = useNavigate(); const [form, setForm] = useState({ profession: '', licenseNumber: '', licenseIssuer: '', bio: '', expertiseAreas: '', organization: '', location: '', languages: '', consultationMethods: '' }); const [documents, setDocuments] = useState([]); const [status, setStatus] = useState(null); const [config, setConfig] = useState(null); const [phone, setPhone] = useState(''); const [message, setMessage] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false)
  useEffect(() => { if (!user) return; Promise.all([expertAPI.getPaymentStatus().catch((err) => { if (err.response?.status !== 404) setError(getApiError(err)); return null }), expertAPI.getPaymentConfig()]).then(([paymentStatus, paymentConfig]) => { setStatus(paymentStatus); setConfig(paymentConfig) }).catch((err) => setError(getApiError(err))) }, [user])
  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value })
  const submitApplication = async (event) => { event.preventDefault(); setBusy(true); setError(''); try { const response = await expertAPI.apply(form); setStatus({ expert_id: response.expert_id, expert_status: 'awaiting_payment', documents_uploaded: 0 }); setMessage(response.message) } catch (err) { setError(getApiError(err)) } finally { setBusy(false) } }
  const uploadDocuments = async () => { if (!status?.expert_id || !documents.length) return; setBusy(true); setError(''); try { for (const document of documents) await expertAPI.uploadDocument(status.expert_id, document); const updated = await expertAPI.getPaymentStatus(); setStatus(updated); setDocuments([]); setMessage('Verification documents uploaded.') } catch (err) { setError(getApiError(err)) } finally { setBusy(false) } }
  const selectDocuments = (event) => { const selected = Array.from(event.target.files || []); const validationError = validateFiles(selected, ['application/pdf', 'image/jpeg', 'image/png']); if (validationError) { setDocuments([]); setError(validationError); event.target.value = ''; return } setError(''); setDocuments(selected) }
  const pay = async (event) => { event.preventDefault(); setBusy(true); setError(''); try { const response = await expertAPI.startPayment(status.expert_id, phone); setMessage(response.customer_message || 'M-Pesa request sent. Check your phone to approve it.'); setStatus({ ...status, payment_status: response.payment_status, amount: response.amount }) } catch (err) { setError(getApiError(err)) } finally { setBusy(false) } }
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
  if (!user) return <section className="page-section"><h1>Become an IN4 expert</h1><p>Please log in before applying.</p><button className="button" onClick={() => navigate('/login')}>Log in</button></section>
  return <section className="page-section application-page"><span className="eyebrow">Professional verification</span><h1>Become an IN4 expert</h1><p>Share your professional credentials so users can find reliable help. Your application enters review after documents and M-Pesa payment are complete.</p>{message && <p className="success-message">{message}</p>}{error && <p className="error-message" role="alert">{error}</p>}{!status?.expert_id ? <form className="application-form" onSubmit={submitApplication}><h2>Professional details</h2><div className="form-row"><input required placeholder="Profession" value={form.profession} onChange={update('profession')}/><input required placeholder="License number" value={form.licenseNumber} onChange={update('licenseNumber')}/></div><input required placeholder="License issuer" value={form.licenseIssuer} onChange={update('licenseIssuer')}/><input placeholder="Organization" value={form.organization} onChange={update('organization')}/><input placeholder="Location" value={form.location} onChange={update('location')}/><input placeholder="Languages" value={form.languages} onChange={update('languages')}/><input placeholder="Consultation methods" value={form.consultationMethods} onChange={update('consultationMethods')}/><input placeholder="Areas of expertise" value={form.expertiseAreas} onChange={update('expertiseAreas')}/><textarea required rows="6" placeholder="Tell users about your experience" value={form.bio} onChange={update('bio')}/><button className="button" disabled={busy}>{busy ? 'Saving…' : 'Save application'}</button></form> : <div className="application-steps"><div className="application-step"><span className="step-number">1</span><div><h2>Upload supporting documents</h2><p>Upload PDF, JPEG, or PNG files. Each file must be smaller than 10 MB.</p><input type="file" accept="application/pdf,image/jpeg,image/png" multiple onChange={selectDocuments}/>{documents.length > 0 && <button className="button" onClick={uploadDocuments} disabled={busy}>Upload {documents.length} document{documents.length === 1 ? '' : 's'}</button>}<p className="status-line">{status.documents_uploaded || 0} document{status.documents_uploaded === 1 ? '' : 's'} uploaded</p></div></div><div className="application-step"><span className="step-number">2</span><div><h2>Pay verification fee</h2><p>{config?.available ? `Verification fee: ${config.amount} ${config.currency}.` : 'M-Pesa payments are not currently configured.'}</p><form className="payment-form" onSubmit={pay}><input required type="tel" autoComplete="tel" maxLength="16" placeholder="M-Pesa number (e.g. 0712345678)" value={phone} onChange={(event) => setPhone(event.target.value)}/><button className="button" disabled={busy || !config?.available || !status.documents_uploaded}>{busy ? 'Sending request…' : 'Pay with M-Pesa'}</button></form><p className="status-line">Payment status: {status.payment_status || 'Not started'}{['initiating', 'pending'].includes(status.payment_status) ? ' — approve the prompt on your phone' : ''}</p></div></div></div>}</section>
}
