import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { ACCESS_TOKEN_KEY } from '../services/api'
import * as authService from '../services/authService'
import type { User } from '../types'
import { AuthContext, type AuthContextValue } from './auth'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(ACCESS_TOKEN_KEY),
  )
  const [isLoading, setIsLoading] = useState(true)

  const clearAuth = useCallback(() => {
    localStorage.removeItem(ACCESS_TOKEN_KEY)
    setToken(null)
    setUser(null)
  }, [])

  useEffect(() => {
    let cancelled = false

    async function hydrate() {
      const storedToken = localStorage.getItem(ACCESS_TOKEN_KEY)

      if (!storedToken) {
        if (!cancelled) {
          setIsLoading(false)
        }
        return
      }

      setToken(storedToken)

      try {
        const currentUser = await authService.getMe()

        if (
          !cancelled &&
          localStorage.getItem(ACCESS_TOKEN_KEY) === storedToken
        ) {
          setUser(currentUser)
        }
      } catch {
        if (!cancelled) {
          clearAuth()
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    void hydrate()

    return () => {
      cancelled = true
    }
  }, [clearAuth])

  useEffect(() => {
    function handleLogout() {
      clearAuth()
    }

    window.addEventListener('auth:logout', handleLogout)
    return () => window.removeEventListener('auth:logout', handleLogout)
  }, [clearAuth])

  const login = useCallback(async (email: string, password: string) => {
    const data = await authService.login({ email, password })
    localStorage.setItem(ACCESS_TOKEN_KEY, data.access_token)
    setToken(data.access_token)
    setUser(data.user)
  }, [])

  const register = useCallback(
    async (fullName: string, email: string, password: string) => {
      const data = await authService.register({
        full_name: fullName,
        email,
        password,
      })
      localStorage.setItem(ACCESS_TOKEN_KEY, data.access_token)
      setToken(data.access_token)
      setUser(data.user)
    },
    [],
  )

  const logout = useCallback(() => {
    clearAuth()
  }, [clearAuth])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      register,
      logout,
    }),
    [user, token, isLoading, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}