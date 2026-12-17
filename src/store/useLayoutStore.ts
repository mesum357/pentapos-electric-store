import { create } from 'zustand'

interface LayoutState {
  sidebarCollapsed: boolean
  mobileSidebarOpen: boolean
  customizerOpen: boolean
  toggleSidebar: () => void
  setSidebarCollapsed: (v: boolean) => void
  setMobileSidebarOpen: (v: boolean) => void
  toggleCustomizer: () => void
  setCustomizerOpen: (v: boolean) => void
}

export const useLayoutStore = create<LayoutState>((set) => ({
  sidebarCollapsed: false,
  mobileSidebarOpen: false,
  customizerOpen: false,
  toggleSidebar: () =>
    set((s) => {
      if (window.innerWidth < 992) {
        return { mobileSidebarOpen: !s.mobileSidebarOpen }
      }
      return { sidebarCollapsed: !s.sidebarCollapsed }
    }),
  setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),
  setMobileSidebarOpen: (v) => set({ mobileSidebarOpen: v }),
  toggleCustomizer: () => set((s) => ({ customizerOpen: !s.customizerOpen })),
  setCustomizerOpen: (v) => set({ customizerOpen: v }),
}))
