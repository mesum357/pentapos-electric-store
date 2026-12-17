import { IconMinus, IconPlus, IconTrash } from '@tabler/icons-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Order, Product } from '@/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { BarcodeScanField } from '@/components/pos/BarcodeScanField'
import { ProductGrid } from '@/components/pos/ProductGrid'
import { ReceiptModal } from '@/components/receipts/ReceiptModal'
import { Button } from '@/components/ui/Button'
import { customers } from '@/data/customers'
import { useBarcodeScan } from '@/hooks/useBarcodeScan'
import { displayDateFromIso, displayTimeFromInput } from '@/lib/datetime'
import { formatCurrency } from '@/lib/format'
import { useCategoryStore } from '@/store/useCategoryStore'
import { usePosStore } from '@/store/usePosStore'
import { useProductStore } from '@/store/useProductStore'

function nowStamp() {
  const now = new Date()
  return {
    date: now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    time: now.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
  }
}

export function AddSalePage() {
  const addToCart = usePosStore((s) => s.addToCart)
  const cart = usePosStore((s) => s.cart)
  const updateQty = usePosStore((s) => s.updateQty)
  const removeFromCart = usePosStore((s) => s.removeFromCart)
  const clearCart = usePosStore((s) => s.clearCart)
  const total = usePosStore((s) => s.total)
  const subtotal = usePosStore((s) => s.subtotal)
  const taxAmount = usePosStore((s) => s.taxAmount)
  const completeSale = usePosStore((s) => s.completeSale)
  const products = useProductStore((s) => s.products)
  const categories = useCategoryStore((s) => s.categories)

  const [customerName, setCustomerName] = useState(customers[0]?.name ?? '')
  const [customInvoice, setCustomInvoice] = useState(false)
  const [stamp, setStamp] = useState(nowStamp)
  const [customDate, setCustomDate] = useState('')
  const [customTime, setCustomTime] = useState('')
  const [productName, setProductName] = useState('')
  const [categoryName, setCategoryName] = useState('')
  const [paidAmount, setPaidAmount] = useState(0)
  const [message, setMessage] = useState('')
  const [receipt, setReceipt] = useState<Order | null>(null)
  const [receiptOpen, setReceiptOpen] = useState(false)

  useEffect(() => {
    if (customInvoice) return
    const id = window.setInterval(() => setStamp(nowStamp()), 1000)
    return () => window.clearInterval(id)
  }, [customInvoice])

  useEffect(() => {
    setPaidAmount(Number(total().toFixed(2)))
  }, [cart, total])

  const suggestions = useMemo(() => {
    const q = productName.trim().toLowerCase()
    return products.filter((p) => {
      const matchCat = !categoryName || p.category === categoryName
      const matchQ = !q || p.name.toLowerCase().includes(q)
      return matchCat && matchQ
    })
  }, [products, productName, categoryName])

  const enableCustomInvoice = () => {
    setCustomInvoice(true)
    setCustomDate('')
    setCustomTime('')
    setMessage('')
  }

  const exitCustomInvoice = () => {
    setCustomInvoice(false)
    setCustomDate('')
    setCustomTime('')
    setStamp(nowStamp())
    setMessage('')
  }

  const tryAddProduct = useCallback(
    (product: Product) => {
      const before = usePosStore
        .getState()
        .cart.find((c) => c.product.id === product.id)?.qty
      addToCart(product)
      const after = usePosStore
        .getState()
        .cart.find((c) => c.product.id === product.id)?.qty
      if (after === before) {
        setMessage(
          product.stock <= 0
            ? `${product.name} is out of stock`
            : `Cannot sell more than available stock (${product.stock})`,
        )
        return false
      }
      setMessage(`Added ${product.name}`)
      setProductName('')
      return true
    },
    [addToCart],
  )

  const handleBarcodeScan = useCallback(
    (code: string) => {
      const product = useProductStore.getState().getByBarcode(code)
      if (!product) {
        setMessage(`No product found for barcode "${code}"`)
        return
      }
      tryAddProduct(product)
    },
    [tryAddProduct],
  )

  const barcode = useBarcodeScan({
    enabled: true,
    onScan: handleBarcodeScan,
  })

  const recordSale = () => {
    if (!customerName.trim()) {
      setMessage('Enter a customer name')
      return
    }
    if (!cart.length) {
      setMessage('Add at least one product')
      return
    }
    if (customInvoice && (!customDate || !customTime)) {
      setMessage('Enter date and time for the custom invoice')
      return
    }
    for (const item of cart) {
      const live = useProductStore.getState().getById(item.product.id)
      if (!live || item.qty > live.stock) {
        setMessage(
          `Not enough stock for ${item.product.name} (available ${live?.stock ?? 0})`,
        )
        return
      }
    }
    const customer = customers.find(
      (c) => c.name.toLowerCase() === customerName.trim().toLowerCase(),
    )
    const order = completeSale({
      customer: customerName.trim(),
      customerAvatar: customer?.avatar,
      paidAmount,
      payment: paidAmount >= total() ? 'cash' : 'split',
      ...(customInvoice
        ? {
            date: displayDateFromIso(customDate),
            time: displayTimeFromInput(customTime),
            isoDate: customDate,
          }
        : {}),
    })
    if (order) {
      setMessage(`Sale ${order.id} recorded`)
      setPaidAmount(0)
      setReceipt(order)
      setReceiptOpen(true)
      if (customInvoice) exitCustomInvoice()
    } else {
      setMessage('Sale failed — check product stock quantities')
    }
  }

  return (
    <div>
      <PageHeader
        title={customInvoice ? 'Custom Sale Invoice' : 'Add Sale'}
        subtitle={
          customInvoice
            ? 'Enter any past or current date/time for backdated sales'
            : 'Record a sale with customer and payment details'
        }
        actions={
          customInvoice ? (
            <Button variant="outline" onClick={exitCustomInvoice}>
              Exit Custom Invoice
            </Button>
          ) : (
            <Button variant="outline" onClick={enableCustomInvoice}>
              Custom Invoice
            </Button>
          )
        }
      />

      <div className="mb-4 card-surface grid grid-cols-1 gap-4 p-4 md:grid-cols-3">
        <label className="block space-y-1.5 text-sm md:col-span-1">
          <span className="font-medium text-[var(--text)]">Customer Name</span>
          <input
            list="customer-list"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
            placeholder="Type customer name"
          />
          <datalist id="customer-list">
            {customers.map((c) => (
              <option key={c.id} value={c.name} />
            ))}
          </datalist>
        </label>
        {customInvoice ? (
          <>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-[var(--text)]">Date</span>
              <input
                type="date"
                value={customDate}
                onChange={(e) => setCustomDate(e.target.value)}
                className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
              />
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-[var(--text)]">Time</span>
              <input
                type="time"
                step={1}
                value={customTime}
                onChange={(e) => setCustomTime(e.target.value)}
                className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
              />
            </label>
          </>
        ) : (
          <>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-[var(--text)]">Date</span>
              <input
                readOnly
                value={stamp.date}
                className="h-10 w-full cursor-not-allowed rounded-[5px] border border-[var(--border-color)] bg-[var(--light)] px-3 text-[var(--text-muted)] outline-none"
              />
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-[var(--text)]">Time</span>
              <input
                readOnly
                value={stamp.time}
                className="h-10 w-full cursor-not-allowed rounded-[5px] border border-[var(--border-color)] bg-[var(--light)] px-3 text-[var(--text-muted)] outline-none"
              />
            </label>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-7">
          <div className="card-surface space-y-3 p-4">
            <BarcodeScanField
              value={barcode.value}
              onChange={barcode.setValue}
              onKeyDown={barcode.onKeyDown}
              inputRef={barcode.inputRef}
            />
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium text-[var(--text)]">Product Name</span>
                <input
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
                  placeholder="Type product name"
                />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium text-[var(--text)]">Category</span>
                <select
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
                >
                  <option value="">All categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {!categories.length ? (
              <p className="text-xs text-[var(--text-muted)]">
                No categories yet — add some on the Categories page.
              </p>
            ) : null}
          </div>
          <ProductGrid products={suggestions} onAdd={tryAddProduct} />
        </div>

        <div className="xl:col-span-5">
          <div className="card-surface flex h-full flex-col">
            <div className="border-b border-[var(--border-color)] px-4 py-3">
              <h3 className="font-semibold text-[var(--text)]">
                Sale Items ({cart.length})
              </h3>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto p-3">
              {!cart.length ? (
                <p className="py-8 text-center text-sm text-[var(--text-muted)]">
                  Type a product name or pick a suggestion
                </p>
              ) : (
                cart.map((item) => {
                  const available =
                    products.find((p) => p.id === item.product.id)?.stock ??
                    item.product.stock
                  return (
                    <div
                      key={item.product.id}
                      className="flex items-center gap-3 rounded-[5px] border border-[var(--border-color)] p-2"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {item.product.name}
                        </p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {item.product.category} · {formatCurrency(item.product.price)}{' '}
                          · Stock {available}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          className="flex h-7 w-7 items-center justify-center rounded-[5px] bg-[var(--light)]"
                          onClick={() =>
                            updateQty(item.product.id, item.qty - 1)
                          }
                        >
                          <IconMinus size={14} />
                        </button>
                        <span className="w-6 text-center text-sm">{item.qty}</span>
                        <button
                          type="button"
                          className="flex h-7 w-7 items-center justify-center rounded-[5px] bg-[var(--light)] disabled:opacity-40"
                          disabled={item.qty >= available}
                          onClick={() =>
                            updateQty(item.product.id, item.qty + 1)
                          }
                        >
                          <IconPlus size={14} />
                        </button>
                        <button
                          type="button"
                          className="ml-1 flex h-7 w-7 items-center justify-center rounded-[5px] text-danger"
                          onClick={() => removeFromCart(item.product.id)}
                        >
                          <IconTrash size={14} />
                        </button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            <div className="space-y-3 border-t border-[var(--border-color)] p-4">
              <div className="flex justify-between text-sm text-[var(--text-muted)]">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal())}</span>
              </div>
              <div className="flex justify-between text-sm text-[var(--text-muted)]">
                <span>Tax</span>
                <span>{formatCurrency(taxAmount())}</span>
              </div>
              <div className="flex justify-between text-base font-bold">
                <span>Total</span>
                <span className="text-primary">{formatCurrency(total())}</span>
              </div>
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium">Total Paid Amount</span>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(Number(e.target.value) || 0)}
                  className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
                />
              </label>
              <p className="text-sm text-[var(--text-muted)]">
                Remaining:{' '}
                <span className="font-medium text-[var(--text)]">
                  {formatCurrency(Math.max(0, total() - paidAmount))}
                </span>
              </p>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="light" onClick={clearCart} disabled={!cart.length}>
                  Clear
                </Button>
                <Button onClick={recordSale} disabled={!cart.length}>
                  Record Sale
                </Button>
              </div>
              {message ? (
                <p
                  className={`text-center text-sm ${
                    message.startsWith('Added') || message.includes('recorded')
                      ? 'text-success'
                      : 'text-danger'
                  }`}
                >
                  {message}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <ReceiptModal
        open={receiptOpen}
        onClose={() => setReceiptOpen(false)}
        kind="sale"
        sale={receipt}
        title="Sale Invoice"
      />
    </div>
  )
}
