import { useEffect, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { authAPI, getApiError } from '../api/client'

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''
  const [message, setMessage] = useState('')
  const [error, setError] = useState(token ? '' : 'This verification link is incomplete.')

  useEffect(() => {
    if (!token) return
    authAPI.verifyEmail(token).then((data) => setMessage(data.message)).catch((err) => setError(getApiError(err)))
  }, [token])

  return <section className="page-section">
    <span className="eyebrow">Email verification</span>
    {message && <><h1><CheckCircle2 size={32} /> Email verified</h1><p>{message}</p><Link className="button" to="/dashboard">Open my dashboard</Link></>}
    {error && <><h1>We could not verify this email</h1><p className="error-message">{error}</p><Link className="button" to="/login">Continue to sign in</Link></>}
  </section>
}
