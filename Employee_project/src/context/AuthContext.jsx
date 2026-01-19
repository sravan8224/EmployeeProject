import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { findUserByCredentials } from '../data/mockUsers'

const AuthContext = createContext(null)

const STORAGE_KEY = 'ems_current_user'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isBootstrapping, setIsBootstrapping] = useState(true)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      setUser(raw ? JSON.parse(raw) : null)
    } catch {
      setUser(null)
    } finally {
      setIsBootstrapping(false)
    }
  }, [])

  useEffect(() => {
    try {
      if (!user) localStorage.removeItem(STORAGE_KEY)
      else localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
    } catch {
      // ignore storage errors (UI-only app)
    }
  }, [user])

  async function login({ email, password }) {
    // Simulate an API call
    await new Promise((r) => setTimeout(r, 350))

    const match = findUserByCredentials({ email, password })
    if (!match) {
      const err = new Error('Invalid email or password')
      err.code = 'INVALID_CREDENTIALS'
      throw err
    }

    const safeUser = {
      id: match.id,
      name: match.name,
      email: match.email,
      role: match.role,
    }
    setUser(safeUser)
    return safeUser
  }

  function logout() {
    setUser(null)
  }

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isBootstrapping,
      login,
      logout,
    }),
    [user, isBootstrapping],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider />')
  return ctx
}


