import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { setUnauthorizedHandler, tokenStorage } from '../services/api'
import { authService } from '../services'
import type { User } from '../types'

interface AuthContextValue {
  user: User | null
  loading: boolean
  isAdmin: boolean
  login: (email: string, password: string) => Promise<User>
  register: (data: { fullName: string; email: string; password: string; phone: string }) => Promise<User>
  logout: () => Promise<void>
  setUser: (user: User) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

/**
 * Keeps the logged-in user. The JWT is stored in localStorage so a page refresh keeps the session.
 * The token expires on the server (120 min). React escapes all output, which protects against XSS.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const clearSession = useCallback(() => {
    tokenStorage.clear()
    setUser(null)
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(clearSession)
    if (!tokenStorage.get()) {
      setLoading(false)
      return
    }
    authService.me()
      .then(setUser)
      .catch(clearSession)
      .finally(() => setLoading(false))
  }, [clearSession])

  const login = useCallback(async (email: string, password: string) => {
    const res = await authService.login(email, password)
    tokenStorage.set(res.token)
    setUser(res.user)
    return res.user
  }, [])

  const register = useCallback(async (data: { fullName: string; email: string; password: string; phone: string }) => {
    const res = await authService.register(data)
    tokenStorage.set(res.token)
    setUser(res.user)
    return res.user
  }, [])

  const logout = useCallback(async () => {
    try {
      await authService.logout()   // server blacklists the token
    } finally {
      clearSession()
    }
  }, [clearSession])

  const value = useMemo(
    () => ({ user, loading, isAdmin: user?.role === 'ADMIN', login, register, logout, setUser }),
    [user, loading, login, register, logout],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
