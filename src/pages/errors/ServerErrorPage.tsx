import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'

export function ServerErrorPage() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[var(--body-bg)] p-6 text-center">
      <p className="text-6xl font-bold text-danger">500</p>
      <h1 className="text-2xl font-bold text-[var(--text)]">Server Error</h1>
      <p className="max-w-md text-sm text-[var(--text-muted)]">
        Something went wrong on our side. Please try again shortly.
      </p>
      <Link to="/">
        <Button>Back to Dashboard</Button>
      </Link>
    </div>
  )
}
