import { Badge } from '../components/ui/Badge'

export function SettingsPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center bg-canvas px-6 py-20 text-center">
      <Badge variant="soft">Settings</Badge>
      <h1 className="mt-6 text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
        Settings
      </h1>
      <p className="mt-4 max-w-md text-sm leading-6 text-ink/65">
        Placeholder for workspace, profile, model, and preference settings.
      </p>
    </div>
  )
}