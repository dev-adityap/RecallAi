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
  const { register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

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