import { Outlet } from 'react-router-dom'
import { Footer } from '@/components/layout/Footer'
import { Sidebar } from '@/components/layout/Sidebar'
import { ThemeCustomizer } from '@/components/layout/ThemeCustomizer'
import { Topbar } from '@/components/layout/Topbar'
import { useLayoutStore } from '@/store/useLayoutStore'

export function MainLayout() {
  const { sidebarCollapsed } = useLayoutStore()
  const marginLeft = sidebarCollapsed
    ? 'var(--sidenav-width-sm)'
    : 'var(--sidenav-width)'

  return (
    <div className="min-h-dvh bg-[var(--body-bg)]">
      <Sidebar />
      <div
        className="flex min-h-dvh flex-col transition-[margin] duration-200 max-lg:!ml-0"
        style={{ marginLeft }}
      >
        <Topbar />
        <main className="page-wrapper flex-1">
          <Outlet />
        </main>
        <Footer />
      </div>
      <ThemeCustomizer />
    </div>
  )
}
