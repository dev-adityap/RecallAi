import { useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'

interface AuthErrors {
  name?: string
  email?: string
  password?: string
  confirmPassword?: string
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const successMessage =
  'Details validated. Account creation will connect to the backend in the next phase.'

export function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState<AuthErrors>({})
  const [status, setStatus] = useState('')

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    setName(event.target.value)
    if (errors.name) {
      setErrors((current) => ({ ...current, name: undefined }))
    }
    setStatus('')
  }

  function handleEmailChange(event: ChangeEvent<HTMLInputElement>) {
    setEmail(event.target.value)
    if (errors.email) {
      setErrors((current) => ({ ...current, email: undefined }))
    }
    setStatus('')
  }

  function handlePasswordChange(event: ChangeEvent<HTMLInputElement>) {
    setPassword(event.target.value)
    if (errors.password || errors.confirmPassword) {
      setErrors((current) => ({
        ...current,
        password: undefined,
        confirmPassword: undefined,
      }))
    }
    setStatus('')
  }

  function handleConfirmPasswordChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    setConfirmPassword(event.target.value)
    if (errors.confirmPassword) {
      setErrors((current) => ({ ...current, confirmPassword: undefined }))
    }
    setStatus('')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors: AuthErrors = {}

    if (!name.trim()) {
      nextErrors.name = 'Full name is required.'
    }

    if (!email.trim()) {
      nextErrors.email = 'Email is required.'
    } else if (!emailPattern.test(email)) {
      nextErrors.email = 'Enter a valid email address.'
    }

    if (!password) {
      nextErrors.password = 'Password is required.'
    } else if (password.length < 8) {
      nextErrors.password = 'Use at least 8 characters.'
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.'
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setStatus('')
      return
    }

    setStatus(successMessage)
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
              onChange={handleNameChange}
              error={errors.name}
            />

            <Input
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={handleEmailChange}
              error={errors.email}
            />

            <Input
              label="Password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={password}
              onChange={handlePasswordChange}
              error={errors.password}
            />

            <Input
              label="Confirm password"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={handleConfirmPasswordChange}
              error={errors.confirmPassword}
            />

            {status ? (
              <div
                role="status"
                aria-live="polite"
                className="rounded-xl border border-black/5 bg-[#f6f7ed] px-3 py-2.5 text-xs leading-5 text-ink/70"
              >
                {status}
              </div>
            ) : null}

            <Button type="submit" className="w-full">
              Create account
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-ink/60">
            Already have an account?{' '}
            <Link
              to="/login"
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