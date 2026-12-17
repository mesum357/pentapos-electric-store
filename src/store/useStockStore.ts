import { create } from 'zustand'
import type { StockInLine, StockInReceipt } from '@/types'

interface StockState {
  receipts: StockInReceipt[]
  addReceipt: (payload: {
    supplier: string
    items: StockInLine[]
    paidAmount: number
    date?: string
    time?: string
    isoDate?: string
  }) => StockInReceipt | null
}

export const useStockStore = create<StockState>((set, get) => ({
  receipts: [],

  addReceipt: ({ supplier, items, paidAmount, date, time, isoDate }) => {
    if (!items.length || !supplier.trim()) return null
    const now = new Date()
    const totalCost = items.reduce((s, i) => s + i.buyingPrice * i.qty, 0)
    const paid = Math.max(0, paidAmount)
    const receipt: StockInReceipt = {
      id: `SI-${2400 + get().receipts.length + 1}`,
      supplier: supplier.trim(),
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
          second: '2-digit',
        }),
      isoDate: isoDate || now.toISOString().slice(0, 10),
      items,
      totalCost: Number(totalCost.toFixed(2)),
      paidAmount: paid,
      remaining: Math.max(0, Number((totalCost - paid).toFixed(2))),
      handledBy: 'Admin',
    }
    set((s) => ({ receipts: [receipt, ...s.receipts] }))
    return receipt
  },
}))
