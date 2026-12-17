import { useEffect } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { AppRoutes } from '@/routes'
import { setPdfCompanyInfo } from '@/lib/pdf'
import { useAuthStore } from '@/store/useAuthStore'
import { useStoreBranding } from '@/store/useStoreBranding'
import { useThemeStore } from '@/store/useThemeStore'

export default function App() {
  const applyTheme = useThemeStore((s) => s.applyTheme)
  const hydrate = useAuthStore((s) => s.hydrate)
  const loadPublic = useStoreBranding((s) => s.loadPublic)
  const name = useStoreBranding((s) => s.name)
  const address = useStoreBranding((s) => s.address)
  const phone = useStoreBranding((s) => s.phone)

  useEffect(() => {
    applyTheme()
  }, [applyTheme])

  useEffect(() => {
    void hydrate()
    void loadPublic()
  }, [hydrate, loadPublic])

  useEffect(() => {
    setPdfCompanyInfo({ name, address, phone })
  }, [name, address, phone])

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
