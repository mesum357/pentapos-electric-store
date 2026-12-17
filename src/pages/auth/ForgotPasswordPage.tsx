import { Link } from 'react-router-dom'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'

export function ForgotPasswordPage() {
  const [sent, setSent] = useState(false)

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        setSent(true)
      }}
    >
      <div>
        <h2 className="text-lg font-bold text-[var(--text)]">Forgot Password</h2>
        <p className="text-sm text-[var(--text-muted)]">
          Enter your email and we will send a reset link
        </p>
      </div>
      <label className="block space-y-1 text-sm">
        <span className="font-medium">Email</span>
        <input
          type="email"
          required
          className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
        />
      </label>
      <Button type="submit" fullWidth>
        Send Reset Link
      </Button>
      {sent ? (
        <p className="text-sm text-success">Reset link sent (demo).</p>
      ) : null}
      <p className="text-center text-sm text-[var(--text-muted)]">
        <Link to="/login" className="text-primary">
          Back to login
        </Link>
      </p>
    </form>
  )
}
