import { useState } from 'react'
import type { FormEvent } from 'react'
import { useAuth } from '../context/auth'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { cx } from '../components/ui/cn'

export function SettingsPage() {
  const { user } = useAuth()
  const [responseStyle, setResponseStyle] = useState('Balanced')
  const [citations, setCitations] = useState(true)
  const [profileNotice, setProfileNotice] = useState('')
  const [passwordNotice, setPasswordNotice] = useState('')
  const [deleteConfirming, setDeleteConfirming] = useState(false)

  const displayName = user?.full_name ?? 'Your Workspace'
  const initials = user?.full_name?.trim().charAt(0).toUpperCase() || 'Y'

  function handleProfileSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setProfileNotice(
      'Profile changes will connect when the profile update endpoint is available. No changes were saved.',
    )
  }

  function handlePasswordUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPasswordNotice(
      'Password updates will connect to the backend in Phase 1. No changes were made.',
    )
  }

  return (
    <div className="bg-canvas">
      <header className="border-b border-black/5 bg-[#f6f7ed]">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Settings
          </h1>
          <p className="mt-2 text-sm text-ink/60">
            Manage your profile, AI preferences, and workspace security.
          </p>
        </div>
      </header>

      <main className="bg-white">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid gap-4 md:grid-cols-2">
            <section className="rounded-2xl border border-black/5 bg-white p-5 sm:p-6">
              <h2 className="text-base font-semibold text-ink">Profile</h2>
              <p className="mt-1 text-sm text-ink/60">
                Update your workspace profile details.
              </p>

              <div className="mt-5 flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-[#f4f4f4] text-sm font-medium text-ink">
                  {initials}
                </span>
                <div>
                  <p className="text-sm font-medium text-ink">{displayName}</p>
                  <p className="truncate text-xs text-ink/50">
                    {user?.email ?? 'Authenticated session'}
                  </p>
                </div>
              </div>

              <form onSubmit={handleProfileSave} className="mt-5 space-y-4">
                <Input
                  label="Full name"
                  placeholder="Your full name"
                  defaultValue={user?.full_name ?? ''}
                />
                <Input
                  label="Email"
                  value={user?.email ?? ''}
                  readOnly
                />
                <p className="text-xs text-ink/50">
                  Email is read-only from your authenticated account.
                </p>

                {profileNotice ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="rounded-xl border border-black/5 bg-[#f6f7ed] px-3 py-2.5 text-xs leading-5 text-ink/70"
                  >
                    {profileNotice}
                  </div>
                ) : null}

                <Button type="submit">Save changes</Button>
              </form>
            </section>

            <section className="rounded-2xl border border-black/5 bg-white p-5 sm:p-6">
              <h2 className="text-base font-semibold text-ink">
                AI & RAG Preferences
              </h2>
              <p className="mt-1 text-sm text-ink/60">
                Control how RecallAI responds and cites your documents.
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="response-style"
                    className="mb-2 block text-sm font-medium text-ink/70"
                  >
                    Default response style
                  </label>
                  <select
                    id="response-style"
                    value={responseStyle}
                    onChange={(event) => setResponseStyle(event.target.value)}
                    className="h-10 w-full rounded-xl border border-[#f4f4f4] bg-white px-3 text-sm text-ink focus:border-ink/30 focus:outline-none focus:ring-2 focus:ring-ink/10"
                  >
                    <option>Concise</option>
                    <option>Balanced</option>
                    <option>Detailed</option>
                  </select>
                </div>

                <div className="flex items-start justify-between gap-4 rounded-xl border border-black/5 bg-[#f6f7ed] p-4">
                  <div>
                    <p className="text-sm font-medium text-ink">
                      Always include page citations
                    </p>
                    <p className="mt-1 text-xs text-ink/50">
                      Attach source citations to grounded answers.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={citations}
                    aria-label="Always include page citations"
                    onClick={() => setCitations((value) => !value)}
                    className={cx(
                      'relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition-colors',
                      citations
                        ? 'bg-ink'
                        : 'border border-[#f4f4f4] bg-[#f4f4f4]',
                    )}
                  >
                    <span
                      className={cx(
                        'absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform',
                        citations ? 'translate-x-4' : 'translate-x-0',
                      )}
                    />
                  </button>
                </div>
              </div>

              <p className="mt-4 text-xs text-ink/50">
                Backend persistence will connect in Phase 4.
              </p>
            </section>
          </div>

          <section className="mt-4 rounded-2xl border border-black/5 bg-white p-5 sm:p-6">
            <h2 className="text-base font-semibold text-ink">
              Security / Account
            </h2>
            <p className="mt-1 text-sm text-ink/60">
              Manage your password and account access.
            </p>

            <form onSubmit={handlePasswordUpdate} className="mt-5 space-y-4">
              <Input
                label="Current password"
                type="password"
                autoComplete="current-password"
              />
              <Input
                label="New password"
                type="password"
                autoComplete="new-password"
              />
              <Input
                label="Confirm password"
                type="password"
                autoComplete="new-password"
              />

              {passwordNotice ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="rounded-xl border border-black/5 bg-[#f6f7ed] px-3 py-2.5 text-xs leading-5 text-ink/70"
                >
                  {passwordNotice}
                </div>
              ) : null}

              <Button type="submit">Update password</Button>
            </form>
          </section>

          <section className="mt-4 rounded-2xl border border-red-500/20 bg-white p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-red-600">Danger Zone</h2>
            <p className="mt-1 text-sm text-ink/60">
              Permanently delete your account and its knowledge base.
            </p>

            <div className="mt-4 flex flex-col gap-3 rounded-xl border border-red-500/20 bg-[#f6f7ed] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium text-ink">Delete account</p>
                <p className="mt-1 text-xs text-ink/50">
                  This action cannot be undone.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteConfirming(true)}
                className="inline-flex h-9 items-center justify-center rounded-xl border border-red-500/30 bg-white px-4 text-sm font-semibold text-red-600 transition-colors hover:bg-[#f6f7ed]"
              >
                Delete account
              </button>
            </div>

            {deleteConfirming ? (
              <div
                role="status"
                className="mt-3 rounded-xl border border-red-500/20 bg-white p-3"
              >
                <p className="text-xs leading-5 text-ink/70">
                  Are you sure? This is a non-destructive placeholder; account
                  deletion is not enabled.
                </p>
                <button
                  type="button"
                  onClick={() => setDeleteConfirming(false)}
                  className="mt-2 text-xs font-medium text-ink/60 underline-offset-4 transition-colors hover:text-ink hover:underline"
                >
                  Cancel
                </button>
              </div>
            ) : null}
          </section>
        </div>
      </main>
    </div>
  )
}