import { useState } from 'react'
import type { FormEvent } from 'react'
import { LogOut, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/auth'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../ui/Card'
import { Input } from '../ui/Input'
import { isOAuthUser } from './authProvider'
import { Notice, type NoticeTone } from './Notice'

type SecurityNotice = {
  tone: NoticeTone
  text: string
} | null

type PasswordErrors = {
  current?: string
  new?: string
  confirm?: string
}

export function SecuritySettings() {
  const { user, token, logout } = useAuth()
  const navigate = useNavigate()
  const isOAuth = isOAuthUser(user)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState<PasswordErrors>({})
  const [notice, setNotice] = useState<SecurityNotice>(null)

  function handleSignOut() {
    logout()
    navigate('/login', { replace: true })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors: PasswordErrors = {}

    if (!currentPassword) {
      nextErrors.current = 'Enter your current password.'
    }

    if (newPassword.length < 8) {
      nextErrors.new = 'Use at least 8 characters.'
    }

    if (newPassword !== confirmPassword) {
      nextErrors.confirm = 'Passwords do not match.'
    }

    if (newPassword && newPassword === currentPassword) {
      nextErrors.new = 'New password must be different from the current password.'
    }

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setNotice(null)
      return
    }

    setNotice({
      tone: 'info',
      text: 'Password updates are not connected to the backend yet. No changes were made.',
    })
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Security & Auth</CardTitle>
          <CardDescription>
            Manage your password and account access. Signed in with{' '}
            {isOAuth ? 'Google' : 'email and password'}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isOAuth ? (
            <Notice tone="info">
              Your account uses Google Sign-In. Password management is
              handled by your Google account.
            </Notice>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Current password"
                type="password"
                value={currentPassword}
                onChange={(event) => {
                  setCurrentPassword(event.target.value)
                  setErrors((current) => ({ ...current, current: undefined }))
                }}
                autoComplete="current-password"
                error={errors.current}
              />
              <Input
                label="New password"
                type="password"
                value={newPassword}
                onChange={(event) => {
                  setNewPassword(event.target.value)
                  setErrors((current) => ({ ...current, new: undefined }))
                }}
                autoComplete="new-password"
                error={errors.new}
              />
              <Input
                label="Confirm new password"
                type="password"
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value)
                  setErrors((current) => ({
                    ...current,
                    confirm: undefined,
                  }))
                }}
                autoComplete="new-password"
                error={errors.confirm}
              />

              {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}

              <Button type="submit">Update password</Button>
            </form>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Active session</CardTitle>
          <CardDescription>Your current browser session.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#f4f4f4] text-ink/70">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-medium text-ink">
                  {token ? 'Active session' : 'No active session'}
                </p>
                <Badge variant="soft">
                  {token ? 'Active' : 'Signed out'}
                </Badge>
              </div>
              <p className="mt-1 text-xs leading-5 text-ink/50">
                {token
                  ? 'You are signed in to this browser.'
                  : 'Sign in to start a session.'}
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleSignOut}
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}