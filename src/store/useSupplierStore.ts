import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { suppliers as seedSuppliers } from '@/data/suppliers'
import type { Supplier } from '@/types'

interface SupplierInput {
  name: string
  contact: string
  address: string
}

interface SupplierState {
  suppliers: Supplier[]
  addSupplier: (input: SupplierInput) => Supplier
  updateSupplier: (id: string, input: SupplierInput) => void
  removeSupplier: (id: string) => void
}

export const useSupplierStore = create<SupplierState>()(
  persist(
    (set, get) => ({
      suppliers: seedSuppliers,

      addSupplier: (input) => {
        const entry: Supplier = {
          id: `s${Date.now()}`,
          name: input.name.trim(),
          contact: input.contact.trim(),
          address: input.address.trim(),
        }
        set({ suppliers: [entry, ...get().suppliers] })
        return entry
      },

      updateSupplier: (id, input) => {
        set({
          suppliers: get().suppliers.map((s) =>
            s.id === id
              ? {
                  ...s,
                  name: input.name.trim(),
                  contact: input.contact.trim(),
                  address: input.address.trim(),
                }
              : s,
          ),
        })
      },

      removeSupplier: (id) => {
        set({ suppliers: get().suppliers.filter((s) => s.id !== id) })
      },
    }),
    { name: 'pentapos-suppliers-v2' },
  ),
)
