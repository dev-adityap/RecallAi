import { useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Database, ShieldCheck, Sparkles, User } from 'lucide-react'
import { cx } from '../components/ui/cn'
import { AIRagSettings } from '../components/settings/AIRagSettings'
import { DataStorageSettings } from '../components/settings/DataStorageSettings'
import { ProfileSettings } from '../components/settings/ProfileSettings'
import { SecuritySettings } from '../components/settings/SecuritySettings'

type SettingsTab = 'profile' | 'ai' | 'security' | 'data'

const tabs: Array<{
  id: SettingsTab
  label: string
  icon: LucideIcon
}> = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'ai', label: 'AI & RAG', icon: Sparkles },
  { id: 'security', label: 'Security', icon: ShieldCheck },
  { id: 'data', label: 'Data & Storage', icon: Database },
]

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile')

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-black/10 bg-[#f6f7ed]">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            Settings
          </h1>
          <p className="mt-2 text-sm leading-6 text-ink/60">
            Manage your account, AI preferences, and workspace data.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-[180px_minmax(0,1fr)] md:gap-6">
          <nav
            aria-label="Settings sections"
            className="md:sticky md:top-6 md:self-start"
          >
            <div
              role="tablist"
              aria-label="Settings sections"
              className="flex gap-1 overflow-x-auto pb-1 md:flex-col md:overflow-visible md:pb-0"
            >
              {tabs.map((tab) => {
                const Icon = tab.icon
                const active = tab.id === activeTab

                return (
                  <button
                    key={tab.id}
                    id={`settings-tab-${tab.id}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-controls="settings-panel"
                    onClick={() => setActiveTab(tab.id)}
                    className={cx(
                      'group flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/30 md:w-full md:justify-start',
                      active
                        ? 'bg-[#f4f4f4] text-ink'
                        : 'text-ink/55 hover:bg-[#f4f4f4]/70 hover:text-ink',
                    )}
                  >
                    <Icon
                      className={cx(
                        'h-4 w-4 shrink-0',
                        active
                          ? 'text-ink'
                          : 'text-ink/40 group-hover:text-ink/60',
                      )}
                    />
                    {tab.label}
                  </button>
                )
              })}
            </div>
          </nav>

          <div
            id="settings-panel"
            role="tabpanel"
            aria-labelledby={`settings-tab-${activeTab}`}
            tabIndex={0}
            className="min-w-0 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/20"
          >
            <div
              key={activeTab}
              className="animate-[settings-panel-in_180ms_ease-out] motion-reduce:animate-none"
            >
              {activeTab === 'profile' ? <ProfileSettings /> : null}
              {activeTab === 'ai' ? <AIRagSettings /> : null}
              {activeTab === 'security' ? <SecuritySettings /> : null}
              {activeTab === 'data' ? <DataStorageSettings /> : null}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}