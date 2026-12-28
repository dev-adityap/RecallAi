import { useState } from 'react'
import type { FormEvent } from 'react'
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
import { getAuthProviderLabel } from './authProvider'
import { Notice } from './Notice'

type ProfileNotice = {
  tone: 'success' | 'error' | 'info'
  text: string
} | null

export function ProfileSettings() {
  const { user } = useAuth()
  const [name, setName] = useState(user?.full_name ?? '')
  const [savedName, setSavedName] = useState(user?.full_name ?? '')
  const [notice, setNotice] = useState<ProfileNotice>(null)

  const displayName = savedName || user?.full_name || 'Your Workspace'
  const initials = displayName.trim().charAt(0).toUpperCase() || 'Y'
  const providerLabel = getAuthProviderLabel(user ?? null)
  const hasChanges = name.trim() !== (user?.full_name ?? '')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextName = name.trim()

    if (!nextName) {
      setNotice({
        tone: 'error',
        text: 'Enter your full name before saving.',
      })
      return
    }

    if (nextName === (user?.full_name ?? '')) {
      setNotice({ tone: 'info', text: 'No changes to save.' })
      return
    }

    setSavedName(nextName)
    setNotice({
      tone: 'success',
      text: 'Profile updated locally. Backend sync is not wired yet.',
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>
          Update the name associated with your account.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#f4f4f4] text-sm font-medium text-ink">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink">
                {displayName}
              </p>
              <p className="truncate text-xs text-ink/50">
                {user?.email ?? 'Authenticated session'}
              </p>
            </div>
          </div>
          <Badge variant="soft" className="shrink-0">
            {providerLabel}
          </Badge>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <Input
            label="Full name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Your full name"
            autoComplete="name"
          />
          <Input
            label="Email"
            value={user?.email ?? ''}
            readOnly
            autoComplete="email"
          />
          <p className="text-xs leading-5 text-ink/50">
            Email is read-only from your authenticated account.
          </p>

          {notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={!hasChanges}>
              Save Changes
            </Button>
            {hasChanges ? (
              <span className="text-xs text-ink/40">
                You have unsaved changes.
              </span>
            ) : null}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}