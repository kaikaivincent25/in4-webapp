import { useEffect, useMemo, useState } from 'react'
import { authAPI, clearAuthTokens, emitAlert, expertAPI, storeAuthTokens } from '../api/client'
import { AuthContext } from './auth-context'

async function notifyBookedConsultations() {
  try {
    const consultations = await expertAPI.myConsultations()
    const upcoming = consultations
      .filter((item) => item.status === 'confirmed' && new Date(item.starts_at) > new Date())
      .sort((first, second) => new Date(first.starts_at) - new Date(second.starts_at))
    if (!upcoming.length) return
    const next = upcoming[0]
    const when = new Date(next.starts_at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
    emitAlert(
      upcoming.length === 1
        ? `You have a consultation booked for ${when}.`
        : `You have ${upcoming.length} consultations booked. Your next one is ${when}.`,
      'success',
    )
  } catch {
    // A notification should never prevent a successful sign-in.
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); const [hasToken] = useState(() => Boolean(sessionStorage.getItem('in4_access_token'))); const [loading, setLoading] = useState(hasToken)
  useEffect(() => { if (!hasToken) return; authAPI.profile().then((data) => setUser(data.user)).catch(() => { clearAuthTokens(); setUser(null) }).finally(() => setLoading(false)) }, [hasToken])
  useEffect(() => { const expire = () => { clearAuthTokens(); setUser(null) }; window.addEventListener('in4:auth-expired', expire); return () => window.removeEventListener('in4:auth-expired', expire) }, [])
  const value = useMemo(() => ({ user, loading, refreshProfile: async () => { const data = await authAPI.profile(); setUser(data.user); return data.user }, login: async (email, password) => { const data = await authAPI.login(email, password); storeAuthTokens(data.tokens.access, data.tokens.refresh); setUser(data.user); await notifyBookedConsultations(); return data }, register: async (payload) => { const data = await authAPI.register(payload); storeAuthTokens(data.tokens.access, data.tokens.refresh); setUser(data.user); return data }, logout: async () => { try { await authAPI.logout() } finally { setUser(null) } } }), [loading, user])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
