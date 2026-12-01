import { useState } from 'react'
import { ArrowRight, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'
import { authAPI, getApiError } from '../api/client'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')
    setSubmitting(true)
    try {
      const data = await authAPI.forgotPassword(email)
      setMessage(data.message)
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setSubmitting(false)
    }
  }

  return <section className="auth-section auth-page">
    <div className="auth-layout">
      <div className="auth-story">
        <Link to="/" className="auth-brand"><span className="brand-mark">i</span> IN4</Link>
        <div className="auth-story-copy"><span className="eyebrow">Account recovery</span><h1>Return to your IN4 space.</h1><p>We will send a secure reset link if an account matches the address you enter.</p></div>
      </div>
      <form className="auth-card auth-form-card" onSubmit={submit}>
        <div className="auth-form-heading"><span className="eyebrow">Reset password</span><h2>Forgot your password?</h2><p>Enter the email address connected to your account.</p></div>
        <label className="field-label" htmlFor="forgot-email">Email address</label>
        <input id="forgot-email" required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
        {message && <p className="success-message" role="status"><Mail size={16} /> {message}</p>}
        {error && <p className="error-message" role="alert">{error}</p>}
        <button className="button button-wide auth-submit" disabled={submitting}>{submitting ? 'Sending secure link…' : <>Send reset link <ArrowRight size={17} /></>}</button>
        <p className="auth-switch"><Link to="/login">Back to sign in</Link></p>
      </form>
    </div>
  </section>
}
