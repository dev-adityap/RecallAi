import { ArrowUpDown, Filter, Menu, Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { Sidebar } from '../components/common/Sidebar'

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="min-h-dvh bg-canvas">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-black/5 bg-[#f6f7ed]">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:gap-4 lg:px-8">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation"
                aria-expanded={sidebarOpen}
                aria-controls="app-sidebar"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-black/5 bg-white text-ink/70 transition-colors hover:text-ink lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>

              <div className="flex flex-1 items-center gap-2 rounded-xl border border-black/5 bg-white px-3 py-2 lg:max-w-md">
                <Search className="h-4 w-4 shrink-0 text-ink/40" />
                <input
                  type="text"
                  placeholder="Search documents or ask anything..."
                  aria-label="Search documents or ask anything"
                  className="w-full bg-transparent text-sm text-ink placeholder:text-ink/40 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 lg:ml-auto">
              <button
                type="button"
                aria-label="Sort"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-black/5 bg-white text-ink/60 transition-colors hover:text-ink"
              >
                <ArrowUpDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Filter"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-black/5 bg-white text-ink/60 transition-colors hover:text-ink"
              >
                <Filter className="h-4 w-4" />
              </button>
              <Link
                to="/upload"
                className="inline-flex h-9 items-center gap-2 rounded-xl bg-ink px-3 text-sm font-semibold text-white transition-colors hover:bg-[#333333] sm:px-4"
              >
                <Plus className="h-4 w-4" />
                + Upload document
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl bg-canvas px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}