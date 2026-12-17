import { IconBuildingStore, IconEye, IconEyeOff, IconLock, IconMail } from '@tabler/icons-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { ApiError } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import { useStoreBranding } from '@/store/useStoreBranding'

export function LoginPage() {
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  const storeName = useStoreBranding((s) => s.name)
  const storeLogo = useStoreBranding((s) => s.logo)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email.trim(), password)
      navigate('/', { replace: true })
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Unable to sign in. Try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="space-y-5" onSubmit={onSubmit} autoComplete="off">
      <div className="flex flex-col items-center text-center">
        <div className="mb-4 flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--light)]">
          {storeLogo ? (
            <img
              src={storeLogo}
              alt={storeName}
              className="h-full w-full object-contain p-2"
            />
          ) : (
            <IconBuildingStore size={36} className="text-primary" />
          )}
        </div>
        <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
          Administrator
        </p>
        <h2 className="mt-1 text-2xl font-bold text-[var(--text)]">
          Sign in to {storeName}
        </h2>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Use your admin credentials to open the dashboard.
        </p>
      </div>

      {error ? (
        <div className="rounded-[5px] border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
          {error}
        </div>
      ) : null}

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium text-[var(--text)]">Email</span>
        <div className="relative">
          <IconMail
            size={16}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="off"
            className="h-11 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent pr-3 pl-10 outline-none focus:border-primary"
            required
          />
        </div>
      </label>

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium text-[var(--text)]">Password</span>
        <div className="relative">
          <IconLock
            size={16}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            className="h-11 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent pr-11 pl-10 outline-none focus:border-primary"
            required
          />
          <button
            type="button"
            className="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--text-muted)]"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <IconEyeOff size={16} /> : <IconEye size={16} />}
          </button>
        </div>
      </label>

      <Button type="submit" fullWidth disabled={loading} className="h-11">
        {loading ? 'Signing in…' : 'Sign In'}
      </Button>
    </form>
  )
}
