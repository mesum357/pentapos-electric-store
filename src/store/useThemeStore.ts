import { create } from 'zustand'

export type ThemeMode = 'light' | 'dark'
export type SidebarColor = 'dark' | 'light'
export type ThemeColor = 'blue' | 'green' | 'orange' | 'purple' | 'teal'

const COLOR_MAP: Record<ThemeColor, string> = {
  blue: '#1F6DB2',
  green: '#0D7858',
  orange: '#E85D04',
  purple: '#7B2CBF',
  teal: '#0D9488',
}

interface ThemeState {
  mode: ThemeMode
  sidebarColor: SidebarColor
  themeColor: ThemeColor
  setMode: (mode: ThemeMode) => void
  toggleMode: () => void
  setSidebarColor: (c: SidebarColor) => void
  setThemeColor: (c: ThemeColor) => void
  applyTheme: () => void
}

function applyDom(mode: ThemeMode, sidebarColor: SidebarColor, themeColor: ThemeColor) {
  document.documentElement.setAttribute('data-theme', mode)
  document.documentElement.classList.remove('sidebar-dark', 'sidebar-light')
  document.documentElement.classList.add(`sidebar-${sidebarColor}`)
  document.documentElement.style.setProperty('--primary', COLOR_MAP[themeColor])
  const rgb =
    themeColor === 'blue'
      ? '31, 109, 178'
      : themeColor === 'green'
        ? '13, 120, 88'
        : themeColor === 'orange'
          ? '232, 93, 4'
          : themeColor === 'purple'
            ? '123, 44, 191'
            : '13, 148, 136'
  document.documentElement.style.setProperty('--primary-rgb', rgb)
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: 'light',
  sidebarColor: 'dark',
  themeColor: 'blue',
  setMode: (mode) => {
    set({ mode })
    const s = get()
    applyDom(mode, s.sidebarColor, s.themeColor)
  },
  toggleMode: () => {
    const next = get().mode === 'light' ? 'dark' : 'light'
    get().setMode(next)
  },
  setSidebarColor: (sidebarColor) => {
    set({ sidebarColor })
    const s = get()
    applyDom(s.mode, sidebarColor, s.themeColor)
  },
  setThemeColor: (themeColor) => {
    set({ themeColor })
    const s = get()
    applyDom(s.mode, s.sidebarColor, themeColor)
  },
  applyTheme: () => {
    const s = get()
    applyDom(s.mode, s.sidebarColor, s.themeColor)
  },
}))
