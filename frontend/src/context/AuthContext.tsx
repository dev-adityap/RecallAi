import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { ACCESS_TOKEN_KEY } from '../services/api'
import { supabase } from '../lib/supabase'
import * as authService from '../services/authService'
import type { User } from '../types'
import { AuthContext, type AuthContextValue } from './auth'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(ACCESS_TOKEN_KEY),
  )
  const [isLoading, setIsLoading] = useState(true)
  const lastExchangedToken = useRef<string | null>(null)

  const clearAuth = useCallback(() => {
    localStorage.removeItem(ACCESS_TOKEN_KEY)
    setToken(null)
    setUser(null)
  }, [])

  const exchangeSupabaseSession = useCallback(async () => {
    const { data, error } = await supabase.auth.getSession()

    if (error || !data.session?.access_token) {
      return
    }

    const accessToken = data.session.access_token

    if (accessToken === lastExchangedToken.current) {
      return
    }

    const storedToken = localStorage.getItem(ACCESS_TOKEN_KEY)
    if (storedToken) {
      return
    }

    lastExchangedToken.current = accessToken

    try {
      const recallai = await authService.googleLogin(accessToken)
      localStorage.setItem(ACCESS_TOKEN_KEY, recallai.access_token)
      setToken(recallai.access_token)
      setUser(recallai.user)
      await supabase.auth.signOut()
    } catch {
      // Supabase token could not be exchanged; leave the user unauthenticated.
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    async function hydrate() {
      const storedToken = localStorage.getItem(ACCESS_TOKEN_KEY)

      if (storedToken) {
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

        return
      }

      await exchangeSupabaseSession()

      if (!cancelled) {
        setIsLoading(false)
      }
    }

    void hydrate()

    return () => {
      cancelled = true
    }
  }, [clearAuth, exchangeSupabaseSession])

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event !== 'SIGNED_IN' || !session?.access_token) {
          return
        }

        const storedToken = localStorage.getItem(ACCESS_TOKEN_KEY)
        if (storedToken) {
          return
        }

        if (session.access_token === lastExchangedToken.current) {
          return
        }

        lastExchangedToken.current = session.access_token

        try {
          const recallai = await authService.googleLogin(
            session.access_token,
          )
          localStorage.setItem(ACCESS_TOKEN_KEY, recallai.access_token)
          setToken(recallai.access_token)
          setUser(recallai.user)
          await supabase.auth.signOut()
        } catch {
          // Supabase token could not be exchanged.
        }
      },
    )

    return () => {
      void data?.subscription.unsubscribe()
    }
  }, [])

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

  const loginWithGoogle = useCallback(() => {
    void supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/login`,
      },
    })
  }, [])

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
      loginWithGoogle,
      logout,
    }),
    [user, token, isLoading, login, register, loginWithGoogle, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}