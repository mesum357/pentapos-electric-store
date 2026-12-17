import { create } from 'zustand'
import { apiFetch } from '@/lib/api'

export interface StoreBranding {
  name: string
  logo: string | null
  address: string
  phone: string
}

interface StoreBrandingState extends StoreBranding {
  loaded: boolean
  loadPublic: () => Promise<void>
  setBranding: (partial: Partial<StoreBranding>) => void
}

const DEFAULTS: StoreBranding = {
  name: 'K-Yar Electronics',
  logo: null,
  address: '',
  phone: '',
}

export const useStoreBranding = create<StoreBrandingState>((set) => ({
  ...DEFAULTS,
  loaded: false,

  loadPublic: async () => {
    try {
      const data = await apiFetch<{
        name: string
        logo: string | null
        address?: string
        phone?: string
      }>('/settings/public')
      set({
        name: data.name || DEFAULTS.name,
        logo: data.logo,
        address: data.address || '',
        phone: data.phone || '',
        loaded: true,
      })
    } catch {
      set({ ...DEFAULTS, loaded: true })
    }
  },

  setBranding: (partial) => set((s) => ({ ...s, ...partial })),
}))
