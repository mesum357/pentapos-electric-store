import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'

export function RegisterPage() {
  const navigate = useNavigate()

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        navigate('/')
      }}
    >
      <div>
        <h2 className="text-lg font-bold text-[var(--text)]">Create Account</h2>
        <p className="text-sm text-[var(--text-muted)]">Set up a staff login for PentaPOS</p>
      </div>
      <label className="block space-y-1 text-sm">
        <span className="font-medium">Full Name</span>
        <input
          required
          className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
        />
      </label>
      <label className="block space-y-1 text-sm">
        <span className="font-medium">Email</span>
        <input
          type="email"
          required
          className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
        />
      </label>
      <label className="block space-y-1 text-sm">
        <span className="font-medium">Password</span>
        <input
          type="password"
          required
          className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
        />
      </label>
      <Button type="submit" fullWidth>
        Register
      </Button>
      <p className="text-center text-sm text-[var(--text-muted)]">
        Already registered?{' '}
        <Link to="/login" className="text-primary">
          Sign in
        </Link>
      </p>
    </form>
  )
}
