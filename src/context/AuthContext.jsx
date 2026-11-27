import { useEffect, useMemo, useState } from 'react'
import { authAPI, clearAuthTokens, storeAuthTokens } from '../api/client'
import { AuthContext } from './auth-context'
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); const [hasToken] = useState(() => Boolean(sessionStorage.getItem('in4_access_token'))); const [loading, setLoading] = useState(hasToken)
  useEffect(() => { if (!hasToken) return; authAPI.profile().then((data) => setUser(data.user)).catch(() => { clearAuthTokens(); setUser(null) }).finally(() => setLoading(false)) }, [hasToken])
  useEffect(() => { const expire = () => { clearAuthTokens(); setUser(null) }; window.addEventListener('in4:auth-expired', expire); return () => window.removeEventListener('in4:auth-expired', expire) }, [])
  const value = useMemo(() => ({ user, loading, login: async (email, password) => { const data = await authAPI.login(email, password); storeAuthTokens(data.tokens.access, data.tokens.refresh); setUser(data.user); return data }, register: async (payload) => { const data = await authAPI.register(payload); storeAuthTokens(data.tokens.access, data.tokens.refresh); setUser(data.user); return data }, logout: async () => { try { await authAPI.logout() } finally { setUser(null) } } }), [loading, user])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
