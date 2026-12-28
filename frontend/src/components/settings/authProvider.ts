import type { User } from '../../types'

export function isOAuthUser(user: User | null): boolean {
  const provider = user?.provider?.toLowerCase()

  return (
    provider === 'google' ||
    provider === 'oauth' ||
    provider === 'firebase'
  )
}

export function getAuthProviderLabel(user: User | null): string {
  return isOAuthUser(user) ? 'Signed in with Google' : 'Email & Password'
}