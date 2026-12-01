import { useState } from 'react'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { authAPI, getApiError } from '../api/client'

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')
    if (password !== confirmation) {
      setError('Passwords do not match.')
      return
    }
    setSubmitting(true)
    try {
      const data = await authAPI.resetPassword({ token, newPassword: password, newPasswordConfirm: confirmation })
      setMessage(data.message)
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setSubmitting(false)
    }
  }

  if (!token) {
    return <section className="page-section"><span className="eyebrow">Password reset</span><h1>This reset link is incomplete</h1><p>Request a new secure link from the sign-in page.</p><Link className="button" to="/forgot-password">Request reset link</Link></section>
  }

  return <section className="auth-section auth-page">
    <div className="auth-layout">
      <div className="auth-story"><Link to="/" className="auth-brand"><span className="brand-mark">i</span> IN4</Link><div className="auth-story-copy"><span className="eyebrow">Secure account update</span><h1>Choose a new password.</h1><p>Use at least 8 characters that are not entirely numeric or alphabetic.</p></div></div>
      <form className="auth-card auth-form-card" onSubmit={submit}>
        <div className="auth-form-heading"><span className="eyebrow">New password</span><h2>Reset your password</h2></div>
        <label className="field-label" htmlFor="reset-password">New password</label>
        <div className="password-field"><input id="reset-password" required type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" /><button type="button" className="password-toggle" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>
        <label className="field-label" htmlFor="reset-confirmation">Confirm password</label>
        <input id="reset-confirmation" required type={showPassword ? 'text' : 'password'} autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} placeholder="Repeat your new password" />
        {message && <p className="success-message" role="status">{message}</p>}
        {error && <p className="error-message" role="alert">{error}</p>}
        <button className="button button-wide auth-submit" disabled={submitting}>{submitting ? 'Updating password…' : <>Reset password <ArrowRight size={17} /></>}</button>
        {message && <p className="auth-switch"><Link to="/login">Continue to sign in</Link></p>}
      </form>
    </div>
  </section>
}
