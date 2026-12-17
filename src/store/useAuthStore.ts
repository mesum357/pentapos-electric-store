import { create } from 'zustand'
import { apiFetch } from '@/lib/api'

export interface AdminUser {
  id: number
  name: string
  email: string
  role: string
}

interface AuthState {
  token: string | null
  admin: AdminUser | null
  hydrated: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  hydrate: () => Promise<void>
  changePassword: (
    currentPassword: string,
    newPassword: string,
  ) => Promise<void>
}

const TOKEN_KEY = 'pentapos_token'

export const useAuthStore = create<AuthState>((set, get) => ({
  token: null,
  admin: null,
  hydrated: false,

  hydrate: async () => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) {
      set({ token: null, admin: null, hydrated: true })
      return
    }
    try {
      const data = await apiFetch<{ admin: AdminUser }>('/auth/me', { token })
      set({ token, admin: data.admin, hydrated: true })
    } catch {
      localStorage.removeItem(TOKEN_KEY)
      set({ token: null, admin: null, hydrated: true })
    }
  },

  login: async (email, password) => {
    const data = await apiFetch<{ token: string; admin: AdminUser }>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      },
    )
    localStorage.setItem(TOKEN_KEY, data.token)
    set({ token: data.token, admin: data.admin })
  },

  logout: () => {
    localStorage.removeItem(TOKEN_KEY)
    set({ token: null, admin: null })
  },

  changePassword: async (currentPassword, newPassword) => {
    const token = get().token
    if (!token) throw new Error('Not authenticated')
    await apiFetch('/auth/change-password', {
      method: 'POST',
      token,
      body: JSON.stringify({ currentPassword, newPassword }),
    })
  },
}))
