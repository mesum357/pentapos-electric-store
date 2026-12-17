import { create } from 'zustand'
import type { CartItem, Order, Product } from '@/types'
import { initialOrders } from '@/data/orders'
import { useProductStore } from '@/store/useProductStore'

function toIsoDate(d: Date) {
  return d.toISOString().slice(0, 10)
}

interface PosState {
  cart: CartItem[]
  discountPercent: number
  taxPercent: number
  heldCarts: CartItem[][]
  orders: Order[]
  addToCart: (product: Product) => void
  removeFromCart: (productId: string) => void
  updateQty: (productId: string, qty: number) => void
  setItemDiscount: (productId: string, discount: number) => void
  setDiscountPercent: (v: number) => void
  setTaxPercent: (v: number) => void
  clearCart: () => void
  holdCart: () => void
  restoreHeld: () => void
  completeSale: (payload: {
    customer: string
    payment?: Order['payment']
    customerAvatar?: string
    paidAmount: number
    /** Optional overrides for custom / backdated invoices */
    date?: string
    time?: string
    isoDate?: string
  }) => Order | null
  subtotal: () => number
  discountAmount: () => number
  taxAmount: () => number
  total: () => number
}

export const usePosStore = create<PosState>((set, get) => ({
  cart: [],
  discountPercent: 0,
  taxPercent: 8,
  heldCarts: [],
  orders: [...initialOrders],

  addToCart: (product) =>
    set((s) => {
      const live =
        useProductStore.getState().getById(product.id) ?? product
      if (live.stock <= 0) return s
      const existing = s.cart.find((c) => c.product.id === live.id)
      if (existing) {
        if (existing.qty >= live.stock) return s
        return {
          cart: s.cart.map((c) =>
            c.product.id === live.id
              ? { ...c, product: live, qty: c.qty + 1 }
              : c,
          ),
        }
      }
      return { cart: [...s.cart, { product: live, qty: 1, discount: 0 }] }
    }),

  removeFromCart: (productId) =>
    set((s) => ({ cart: s.cart.filter((c) => c.product.id !== productId) })),

  updateQty: (productId, qty) =>
    set((s) => {
      if (qty <= 0) {
        return { cart: s.cart.filter((c) => c.product.id !== productId) }
      }
      const live = useProductStore.getState().getById(productId)
      const max = live?.stock ?? 0
      const nextQty = Math.min(qty, Math.max(0, max))
      if (nextQty <= 0) {
        return { cart: s.cart.filter((c) => c.product.id !== productId) }
      }
      return {
        cart: s.cart.map((c) =>
          c.product.id === productId
            ? { ...c, product: live ?? c.product, qty: nextQty }
            : c,
        ),
      }
    }),

  setItemDiscount: (productId, discount) =>
    set((s) => ({
      cart: s.cart.map((c) =>
        c.product.id === productId ? { ...c, discount } : c,
      ),
    })),

  setDiscountPercent: (discountPercent) => set({ discountPercent }),
  setTaxPercent: (taxPercent) => set({ taxPercent }),

  clearCart: () => set({ cart: [], discountPercent: 0 }),

  holdCart: () =>
    set((s) => {
      if (!s.cart.length) return s
      return { heldCarts: [...s.heldCarts, s.cart], cart: [], discountPercent: 0 }
    }),

  restoreHeld: () =>
    set((s) => {
      if (!s.heldCarts.length) return s
      const held = [...s.heldCarts]
      const cart = held.pop()!
      return { cart, heldCarts: held }
    }),

  subtotal: () =>
    get().cart.reduce((sum, c) => sum + c.product.price * c.qty - c.discount, 0),

  discountAmount: () => {
    const sub = get().subtotal()
    return (sub * get().discountPercent) / 100
  },

  taxAmount: () => {
    const afterDiscount = get().subtotal() - get().discountAmount()
    return (afterDiscount * get().taxPercent) / 100
  },

  total: () => get().subtotal() - get().discountAmount() + get().taxAmount(),

  completeSale: ({
    customer,
    payment = 'cash',
    customerAvatar,
    paidAmount,
    date,
    time,
    isoDate,
  }) => {
    const s = get()
    if (!s.cart.length) return null

    const saleItems = s.cart.map((c) => ({
      productId: c.product.id,
      qty: c.qty,
    }))
    const ok = useProductStore.getState().decrementStock(saleItems)
    if (!ok) return null

    const now = new Date()
    const total = s.total()
    const paid = Math.max(0, paidAmount)
    const order: Order = {
      id: `ORD-${String(s.orders.length + 1001).padStart(4, '0')}`,
      customer,
      customerAvatar:
        customerAvatar ??
        `https://picsum.photos/seed/${encodeURIComponent(customer)}/80/80`,
      date:
        date ||
        now.toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
      time:
        time ||
        now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      isoDate: isoDate || toIsoDate(now),
      items: s.cart.map((c) => ({
        productId: c.product.id,
        name: c.product.name,
        qty: c.qty,
        price: c.product.price,
      })),
      total,
      paidAmount: paid,
      remaining: Math.max(0, Number((total - paid).toFixed(2))),
      status: paid >= total ? 'completed' : 'pending',
      payment,
      category: s.cart[0]?.product.category,
    }
    set({ orders: [order, ...s.orders], cart: [], discountPercent: 0 })
    return order
  },
}))
