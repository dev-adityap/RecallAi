import {
  FileText,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Plus,
  Settings,
  Upload,
  X,
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/auth'
import { useDocumentCounts } from '../../hooks/useDocumentCounts'
import { Logo } from './Logo'
import { cx } from '../ui/cn'

interface SidebarProps {
  open: boolean
  onClose: () => void
}

const primaryItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/documents', label: 'Documents', icon: FileText, showBadge: true },
  { to: '/chat', label: 'AI Chat', icon: MessageSquare },
  { to: '/upload', label: 'Upload', icon: Upload },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function Sidebar({ open, onClose }: SidebarProps) {
  const { user, logout } = useAuth()
  const { total, isLoading, error } = useDocumentCounts()
  const navigate = useNavigate()

  const displayName = user?.full_name ?? 'Your Workspace'
  const initials = user?.full_name?.trim().charAt(0).toUpperCase() || 'Y'
  const email = user?.email

  function handleLogout() {
    logout()
    onClose()
    navigate('/login', { replace: true })
  }

  return (
    <>
      {open ? (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
        />
      ) : null}

      <aside
        className={cx(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-black/5 bg-white transition-transform duration-200 lg:z-30 lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
        id="app-sidebar"
        aria-label="Sidebar"
      >
        <div className="flex h-16 items-center justify-between border-b border-black/5 px-5">
          <Logo compact />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink/50 transition-colors hover:bg-[#f4f4f4] hover:text-ink lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Workspace">
          {primaryItems.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  cx(
                    'group flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors',
                    isActive
                      ? 'bg-[#f4f4f4] text-ink font-medium'
                      : 'text-ink/60 hover:bg-[#f4f4f4] hover:text-ink',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={cx(
                        'h-4 w-4 transition-colors',
                        isActive
                          ? 'text-ink'
                          : 'text-ink/40 group-hover:text-ink/60',
                      )}
                    />
                    <span>{item.label}</span>
                    {item.showBadge ? (
                      <span className="ml-auto min-w-5 rounded-full border border-black/5 bg-white px-2 py-0.5 text-center text-[10px] font-medium text-ink/60">
                        {isLoading || error ? '—' : total}
                      </span>
                    ) : null}
                  </>
                )}
              </NavLink>
            )
          })}

          <div className="mt-6 border-t border-black/5 pt-4">
            <p className="px-2 text-[10px] font-medium uppercase tracking-wider text-ink/40">
              Collections
            </p>
            <div className="mt-2 rounded-xl border border-dashed border-[#f4f4f4] px-3 py-3">
              <p className="text-xs text-ink/40">No collections yet</p>
              <button
                type="button"
                className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-ink/70 transition-colors hover:text-ink"
              >
                <Plus className="h-3.5 w-3.5" />
                New collection
              </button>
            </div>
          </div>
        </nav>

        <div className="border-t border-black/5 p-4">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#f4f4f4] text-sm font-medium text-ink">
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">
                {displayName}
              </p>
              <p className="truncate text-xs text-ink/40">
                {email ?? 'Authenticated session'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Logout"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-ink/40 transition-colors hover:bg-[#f4f4f4] hover:text-ink"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}