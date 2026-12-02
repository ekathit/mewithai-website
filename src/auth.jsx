import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const AuthContext = createContext({
  isLoading: true,
  isAuthenticated: false,
  user: null,
  login: () => {},
  logout: async () => {},
  refreshSession: async () => {},
})

function currentReturnTo() {
  if (typeof window === 'undefined') return '/'
  return `${window.location.pathname}${window.location.search}${window.location.hash}` || '/'
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState({ isLoading: true, user: null })

  const refreshSession = async () => {
    try {
      const response = await fetch('/api/auth/session', { credentials: 'include' })
      const body = await response.json()
      setSession({ isLoading: false, user: body.authenticated ? body.user : null })
    } catch {
      setSession({ isLoading: false, user: null })
    }
  }

  useEffect(() => { refreshSession() }, [])

  const value = useMemo(() => ({
    isLoading: session.isLoading,
    isAuthenticated: Boolean(session.user),
    user: session.user,
    login: () => {
      window.location.href = `/api/auth/google/start?return_to=${encodeURIComponent(currentReturnTo())}`
    },
    logout: async () => {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => null)
      setSession({ isLoading: false, user: null })
    },
    refreshSession,
  }), [session.isLoading, session.user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
