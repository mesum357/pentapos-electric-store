import {
  IconLogout,
  IconMaximize,
  IconMenu2,
  IconMoon,
  IconSun,
} from '@tabler/icons-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import pentaposLogo from '@/assets/pentapos-logo.png'
import { SearchInput } from '@/components/ui/SearchInput'
import { useAuthStore } from '@/store/useAuthStore'
import { useLayoutStore } from '@/store/useLayoutStore'
import { useThemeStore } from '@/store/useThemeStore'

export function Topbar() {
  const navigate = useNavigate()
  const logout = useAuthStore((s) => s.logout)
  const admin = useAuthStore((s) => s.admin)
  const { toggleSidebar } = useLayoutStore()
  const { mode, toggleMode } = useThemeStore()
  const [fullscreen, setFullscreen] = useState(false)

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen()
      setFullscreen(true)
    } else {
      await document.exitFullscreen()
      setFullscreen(false)
    }
  }

  return (
    <header
      className="sticky top-0 z-30 grid h-[var(--topbar-height)] grid-cols-[1fr_auto_1fr] items-center gap-2 border-b border-[var(--border-color)] px-3 md:gap-3 md:px-4"
      style={{ background: 'var(--topbar-bg)' }}
    >
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={toggleSidebar}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[5px] text-[var(--text)] hover:bg-[var(--light)]"
          aria-label="Toggle sidebar"
        >
          <IconMenu2 size={20} />
        </button>

        <div className="hidden min-w-0 flex-1 items-center gap-2 lg:flex">
          <SearchInput
            placeholder="Search products, SKU..."
            className="w-full max-w-[220px]"
          />
        </div>
      </div>

      <Link
        to="/"
        className="flex h-10 items-center justify-center px-1"
        aria-label="PentaPOS"
      >
        <img
          src={pentaposLogo}
          alt="PentaPOS"
          className="h-7 w-auto max-w-[160px] object-contain object-center bg-transparent sm:h-8 sm:max-w-[190px]"
        />
      </Link>

      <div className="flex shrink-0 items-center justify-end gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={toggleFullscreen}
          className="flex h-9 w-9 items-center justify-center rounded-[5px] border border-[var(--border-color)] text-[var(--text)] hover:bg-[var(--light)]"
          aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        >
          <IconMaximize size={18} />
        </button>

        <button
          type="button"
          onClick={toggleMode}
          className="flex h-9 w-9 items-center justify-center rounded-[5px] border border-[var(--border-color)] text-[var(--text)] hover:bg-[var(--light)]"
          aria-label="Toggle theme"
        >
          {mode === 'light' ? <IconMoon size={18} /> : <IconSun size={18} />}
        </button>

        <div className="ml-1 flex items-center gap-1.5">
          <div className="hidden text-right sm:block">
            <p className="max-w-[120px] truncate text-xs font-semibold text-[var(--text)]">
              {admin?.name ?? 'Admin'}
            </p>
            <p className="max-w-[120px] truncate text-[10px] text-[var(--text-muted)]">
              {admin?.email ?? ''}
            </p>
          </div>
          <button
            type="button"
            className="relative h-9 w-9 overflow-hidden rounded-full border border-[var(--border-color)]"
            aria-label="Profile"
            title={admin?.email}
          >
            <img
              src="https://picsum.photos/seed/pentapos-admin/80/80"
              alt="Admin"
              className="h-full w-full object-cover"
            />
            <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#09800F]" />
          </button>
          <button
            type="button"
            onClick={() => {
              logout()
              navigate('/login', { replace: true })
            }}
            className="flex h-9 w-9 items-center justify-center rounded-[5px] border border-[var(--border-color)] text-danger hover:bg-[var(--light)]"
            aria-label="Sign out"
            title="Sign out"
          >
            <IconLogout size={18} />
          </button>
        </div>
      </div>
    </header>
  )
}
