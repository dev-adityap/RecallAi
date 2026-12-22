import { Link, Outlet } from 'react-router-dom'
import { Logo } from '../components/common/Logo'
import { Navbar } from '../components/common/Navbar'

export function PublicLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <Navbar />
      <main className="flex-1 bg-canvas">
        <Outlet />
      </main>
      <footer className="border-t border-black/5 bg-white px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Logo compact />
            <div className="text-xs leading-5 text-ink/60">
              <p className="font-medium text-ink">RecallAI — Personal Knowledge Engine</p>
              <p>Your documents. One intelligent memory.</p>
            </div>
          </div>
          <nav
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-ink/60"
            aria-label="Footer"
          >
            <a href="#features" className="transition-colors hover:text-ink">
              Features
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-ink">
              How it works
            </a>
            <a href="#security" className="transition-colors hover:text-ink">
              Security
            </a>
            <Link to="/login" className="transition-colors hover:text-ink">
              Log in
            </Link>
            <Link to="/register" className="transition-colors hover:text-ink">
              Get started
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}