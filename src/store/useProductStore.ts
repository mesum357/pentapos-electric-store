import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Product, StockInLine } from '@/types'
import { useCategoryStore } from '@/store/useCategoryStore'

interface ProductState {
  products: Product[]
  upsertFromStockIn: (items: StockInLine[]) => void
  decrementStock: (items: { productId: string; qty: number }[]) => boolean
  getById: (id: string) => Product | undefined
  getByBarcode: (code: string) => Product | undefined
  syncCategoryCounts: () => void
}

function refreshCategoryCounts(products: Product[]) {
  const cats = useCategoryStore.getState().categories
  for (const cat of cats) {
    const count = products.filter((p) => p.category === cat.name).length
    useCategoryStore.getState().setProductCount(cat.name, count)
  }
}

export const useProductStore = create<ProductState>()(
  persist(
    (set, get) => ({
      products: [],

      getById: (id) => get().products.find((p) => p.id === id),

      getByBarcode: (code) => {
        const needle = code.trim().toLowerCase()
        if (!needle) return undefined
        return get().products.find((p) => {
          const barcode = (p.barcode || '').trim().toLowerCase()
          const sku = (p.sku || '').trim().toLowerCase()
          return barcode === needle || sku === needle
        })
      },

      syncCategoryCounts: () => {
        refreshCategoryCounts(get().products)
      },

      upsertFromStockIn: (items) => {
        if (!items.length) return
        set((s) => {
          const next = [...s.products]
          for (const item of items) {
            const idx = next.findIndex((p) => p.id === item.productId)
            if (idx >= 0) {
              const existing = next[idx]
              const stock = existing.stock + item.qty
              next[idx] = {
                ...existing,
                name: item.productName,
                category: item.category,
                cost: item.buyingPrice,
                price: item.sellingPrice,
                stock,
                barcode: item.barcode || existing.barcode,
                status: stock > 0 ? 'active' : 'out_of_stock',
                unit: item.unit || existing.unit,
              }
            } else {
              next.unshift({
                id: item.productId,
                name: item.productName,
                sku: item.sku || `SKU-${item.productId.slice(-6).toUpperCase()}`,
                brand: '',
                category: item.category,
                price: item.sellingPrice,
                cost: item.buyingPrice,
                stock: item.qty,
                status: item.qty > 0 ? 'active' : 'out_of_stock',
                image: `https://picsum.photos/seed/${encodeURIComponent(item.productName)}/200/200`,
                unit: item.unit || 'pcs',
                barcode: item.barcode || undefined,
              })
            }
          }
          refreshCategoryCounts(next)
          return { products: next }
        })
      },

      decrementStock: (items) => {
        const products = get().products
        for (const item of items) {
          const product = products.find((p) => p.id === item.productId)
          if (!product || product.stock < item.qty) return false
        }
        set((s) => {
          const next = s.products.map((p) => {
            const sold = items.find((i) => i.productId === p.id)
            if (!sold) return p
            const stock = Math.max(0, p.stock - sold.qty)
            return {
              ...p,
              stock,
              status: stock > 0 ? ('active' as const) : ('out_of_stock' as const),
            }
          })
          refreshCategoryCounts(next)
          return { products: next }
        })
        return true
      },
    }),
    { name: 'pentapos-products-v1' },
  ),
)
