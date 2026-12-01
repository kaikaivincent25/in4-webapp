import { useState } from 'react'
import { ArrowRight, Eye, EyeOff, LockKeyhole, Sparkles } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { getApiError } from '../api/client'
import { useAuth } from '../context/auth-context'

export default function LoginPage() {
  const { login } = useAuth(); const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' }); const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false); const [showPassword, setShowPassword] = useState(false)
  const submit = async (event) => { event.preventDefault(); setError(''); setIsSubmitting(true); try { await login(form.email, form.password); navigate('/dashboard') } catch (err) { setError(getApiError(err)) } finally { setIsSubmitting(false) } }
  return <section className="auth-section auth-page"><div className="auth-layout">
    <div className="auth-story"><Link to="/" className="auth-brand"><span className="brand-mark">i</span> IN4</Link><div className="auth-story-copy"><span className="eyebrow"><Sparkles size={13} /> Your thinking space</span><h1>Good information makes room for better decisions.</h1><p>Pick up where you left off with clear ideas, trusted experts, and a space designed for thoughtful progress.</p></div><div className="auth-quote"><span>“</span><p>Stay curious. Stay grounded. Keep moving forward.</p></div></div>
    <form className="auth-card auth-form-card" onSubmit={submit}><div className="auth-form-heading"><span className="eyebrow">Welcome back</span><h2>Sign in to IN4</h2><p>Your trusted information space is ready when you are.</p></div><label className="field-label" htmlFor="login-email">Email address</label><input id="login-email" required type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /><label className="field-label" htmlFor="login-password">Password</label><div className="password-field"><input id="login-password" required type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /><button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>{error && <p className="error-message" role="alert">{error}</p>}<button className="button button-wide auth-submit" disabled={isSubmitting}>{isSubmitting ? <><span className="button-spinner" /> Signing you in…</> : <>Continue <ArrowRight size={17} /></>}</button><div className="auth-safe-note"><LockKeyhole size={14} /> Your information is kept private and secure.</div><p className="auth-switch"><Link to="/forgot-password">Forgot your password?</Link></p><p className="auth-switch">New to IN4? <Link to="/register">Create an account <ArrowRight size={14} /></Link></p></form>
  </div></section>
}
