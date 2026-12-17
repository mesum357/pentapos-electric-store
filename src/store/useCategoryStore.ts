import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AccentColor, Category } from '@/types'

const COLORS: AccentColor[] = [
  'blue',
  'orange',
  'purple',
  'teal',
  'green',
  'danger',
]

interface CategoryInput {
  name: string
  description?: string
}

interface CategoryState {
  categories: Category[]
  addCategory: (input: CategoryInput) => Category | null
  updateCategory: (id: string, input: CategoryInput) => void
  removeCategory: (id: string) => void
  setProductCount: (name: string, count: number) => void
}

export const useCategoryStore = create<CategoryState>()(
  persist(
    (set, get) => ({
      categories: [],

      addCategory: (input) => {
        const name = input.name.trim()
        if (!name) return null
        const exists = get().categories.some(
          (c) => c.name.toLowerCase() === name.toLowerCase(),
        )
        if (exists) return null
        const entry: Category = {
          id: `c${Date.now()}`,
          name,
          description: (input.description || '').trim(),
          productCount: 0,
          image: '',
          color: COLORS[get().categories.length % COLORS.length],
        }
        set({ categories: [entry, ...get().categories] })
        return entry
      },

      updateCategory: (id, input) => {
        const name = input.name.trim()
        if (!name) return
        set({
          categories: get().categories.map((c) =>
            c.id === id
              ? {
                  ...c,
                  name,
                  description: (input.description || '').trim(),
                }
              : c,
          ),
        })
      },

      removeCategory: (id) => {
        set({ categories: get().categories.filter((c) => c.id !== id) })
      },

      setProductCount: (name, count) => {
        set({
          categories: get().categories.map((c) =>
            c.name === name ? { ...c, productCount: count } : c,
          ),
        })
      },
    }),
    { name: 'pentapos-categories-v1' },
  ),
)
