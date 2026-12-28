import { useState } from 'react'
import type { FormEvent } from 'react'
import axios from 'axios'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'

function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError<{ detail?: string | Array<{ msg?: string }> }>(error)) {
    const detail = error.response?.data?.detail

    if (typeof detail === 'string') {
      return detail
    }

    if (Array.isArray(detail)) {
      return detail.map((item) => item.msg ?? 'Invalid request').join('; ')
    }
  }

  return fallback
}

export function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { register, loginWithGoogle } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)

  const from = (
    location.state as { from?: { pathname: string; search?: string } } | null
  )?.from
  const intendedRoute = from
    ? `${from.pathname}${from.search ?? ''}`
    : '/dashboard'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    const nextErrors: string[] = []

    if (!name.trim()) {
      nextErrors.push('Full name is required.')
    }

    if (!email.trim()) {
      nextErrors.push('Email is required.')
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.push('Enter a valid email address.')
    }

    if (!password) {
      nextErrors.push('Password is required.')
    } else if (password.length < 8) {
      nextErrors.push('Use at least 8 characters.')
    }

    if (!confirmPassword) {
      nextErrors.push('Please confirm your password.')
    } else if (confirmPassword !== password) {
      nextErrors.push('Passwords do not match.')
    }

    if (nextErrors.length > 0) {
      setError(nextErrors.join(' '))
      return
    }

    setIsSubmitting(true)

    try {
      await register(name, email, password)
      navigate(intendedRoute, { replace: true })
    } catch (error) {
      setError(
        getApiErrorMessage(
          error,
          'Unable to create your account. Please try again.',
        ),
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleGoogleLogin() {
    setError('')
    setIsGoogleLoading(true)

    try {
      loginWithGoogle()
    } catch (error) {
      setError(
        getApiErrorMessage(error, 'Unable to sign in with Google.'),
      )
    } finally {
      setIsGoogleLoading(false)
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-canvas px-4 py-12 sm:px-6 lg:py-20">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-ink/40">
            Get started
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Create account
          </h1>
          <p className="mt-3 text-sm leading-6 text-ink/60">
            Start building one intelligent memory for all your documents.
          </p>
        </div>

        <div className="rounded-3xl border border-black/5 bg-white p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
              label="Full name"
              autoComplete="name"
              placeholder="Ada Lovelace"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                setError('')
              }}
            />

            <Input
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                setError('')
              }}
            />

            <Input
              label="Password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                setError('')
              }}
            />

            <Input
              label="Confirm password"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value)
                setError('')
              }}
            />

            {error ? (
              <div
                role="alert"
                className="rounded-xl border border-red-500/20 bg-[#f6f7ed] px-3 py-2.5 text-xs leading-5 text-red-600"
              >
                {error}
              </div>
            ) : null}

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Creating account...' : 'Create account'}
            </Button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-black/5 dark:border-white/5" />
            </div>
            <div className="relative flex justify-center text-xs uppercase tracking-[0.15em] text-ink/40 dark:text-white/40">
              <span className="px-4 bg-white">or</span>
            </div>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="lg"
            className="w-full border border-black/10 dark:border-white/10 bg-white dark:bg-[#1f1f1f] text-ink dark:text-white hover:bg-[#f4f4f4] dark:hover:bg-white/10"
            disabled={isSubmitting || isGoogleLoading}
            onClick={handleGoogleLogin}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M12 2.04c-3.08 0-5.89 1.52-7.33 3.86l2.68 2.12c0.42-1.13 1.48-1.95 2.72-1.95 1.84 0 3.26 1.57 3.26 3.52 0 0.91-0.36 1.78-0.89 2.38 1.75 0.49 3.61 0.76 5.47 0.76 5.41 0 8.67-3.86 8.67-8.59 0-0.59-0.05-1.14-0.11-1.69l-2.73-1.1c0.08-0.62 0.13-1.25 0.13-1.91 0-2.58-1.43-4.66-3.8-5.52zm0 16.12c-4.12 0-7.46-3.35-7.46-7.47s3.34-7.47 7.46-7.47c2.61 0 4.93 1.36 6.32 3.43l2.55-2.07c-2.14-2.68-5.47-4.18-8.87-4.18-5.82 0-10.56 4.72-10.56 10.53s4.74 10.53 10.56 10.53c4.15 0 7.74-2.24 9.62-5.75l-2.57-2.12c-1.16 2.07-3.45 3.39-5.95 3.39zm-3.82-10.6c-1.19 0-2.16 0.96-2.16 2.14 0 1.19 0.97 2.15 2.17 2.15 1.2 0 2.17-0.97 2.17-2.15 0-1.18-0.97-2.14-2.18-2.14z"
                clipRule="evenodd"
              />
            </svg>
            Continue with Google
          </Button>

          <p className="mt-5 text-center text-sm text-ink/60">
            Already have an account?{' '}
            <Link
              to="/login"
              state={from ? { from } : undefined}
              className="font-medium text-ink underline-offset-4 transition-colors hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}