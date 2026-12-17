import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import pentaLogo from '@/assets/pentapos-logo.png'
import { useStoreBranding } from '@/store/useStoreBranding'

export function AuthLayout() {
  const loadPublic = useStoreBranding((s) => s.loadPublic)
  const storeName = useStoreBranding((s) => s.name)

  useEffect(() => {
    void loadPublic()
  }, [loadPublic])

  return (
    <div className="relative min-h-dvh overflow-hidden bg-[var(--body-bg)]">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,#0b1f33_0%,#123a5c_42%,#1f6db2_100%)]" />
        <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.18),transparent_35%),radial-gradient(circle_at_80%_10%,rgba(255,255,255,0.12),transparent_30%),radial-gradient(circle_at_70%_80%,rgba(13,120,88,0.25),transparent_40%)]" />
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -right-16 bottom-10 h-80 w-80 rounded-full bg-teal-400/20 blur-3xl" />
      </div>

      <div className="relative z-10 grid min-h-dvh lg:grid-cols-2">
        <aside className="hidden flex-col justify-between p-10 text-white lg:flex">
          <div className="inline-flex items-center justify-center self-start rounded-2xl bg-white px-4 py-3 shadow-sm">
            <img
              src={pentaLogo}
              alt="PentaPOS"
              className="h-12 w-auto object-contain"
            />
          </div>

          <div className="max-w-md space-y-4">
            <p className="text-xs font-semibold tracking-[0.2em] text-white/60 uppercase">
              {storeName}
            </p>
            <h1 className="text-4xl font-bold leading-tight">
              Admin access for your electronics store POS
            </h1>
            <p className="text-base text-white/75">
              Sign in to manage sales, stock, finance reports, and store
              settings for {storeName}.
            </p>
            <ul className="space-y-2 text-sm text-white/70">
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-300" />
                Sales & receipts
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-300" />
                Stock in / inventory
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-300" />
                Finance & customer credit
              </li>
            </ul>
          </div>

          <p className="text-xs text-white/50">
            © {new Date().getFullYear()} {storeName}
          </p>
        </aside>

        <main className="flex items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-md">
            <div className="rounded-[10px] border border-white/15 bg-white/95 p-6 shadow-2xl backdrop-blur sm:p-8">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
