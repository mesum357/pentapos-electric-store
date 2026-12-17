import { IconMinus, IconPlus, IconTrash } from '@tabler/icons-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Product, StockInLine, StockInReceipt } from '@/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { BarcodeScanField } from '@/components/pos/BarcodeScanField'
import { ReceiptModal } from '@/components/receipts/ReceiptModal'
import { Button } from '@/components/ui/Button'
import { useBarcodeScan } from '@/hooks/useBarcodeScan'
import { displayDateFromIso, displayTimeFromInput } from '@/lib/datetime'
import { formatCurrency } from '@/lib/format'
import { useCategoryStore } from '@/store/useCategoryStore'
import { useProductStore } from '@/store/useProductStore'
import { useStockStore } from '@/store/useStockStore'
import { useSupplierStore } from '@/store/useSupplierStore'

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

function makeSku(name: string) {
  const slug = name
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 12)
  return `SKU-${slug || Date.now().toString().slice(-6)}`
}

export function StockInPage() {
  const receipts = useStockStore((s) => s.receipts)
  const addReceipt = useStockStore((s) => s.addReceipt)
  const suppliers = useSupplierStore((s) => s.suppliers)
  const categories = useCategoryStore((s) => s.categories)
  const products = useProductStore((s) => s.products)
  const upsertFromStockIn = useProductStore((s) => s.upsertFromStockIn)

  const [open, setOpen] = useState(false)
  const [customInvoice, setCustomInvoice] = useState(false)
  const [stamp, setStamp] = useState(nowStamp)
  const [customDate, setCustomDate] = useState('')
  const [customTime, setCustomTime] = useState('')
  const [supplier, setSupplier] = useState('')
  const [productName, setProductName] = useState('')
  const [categoryName, setCategoryName] = useState('')
  const [buyingPrice, setBuyingPrice] = useState(0)
  const [sellingPrice, setSellingPrice] = useState(0)
  const [qty, setQty] = useState(1)
  const [entryBarcode, setEntryBarcode] = useState('')
  const [lines, setLines] = useState<StockInLine[]>([])
  const [paidAmount, setPaidAmount] = useState(0)
  const [receipt, setReceipt] = useState<StockInReceipt | null>(null)
  const [receiptOpen, setReceiptOpen] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!open || customInvoice) return
    const id = window.setInterval(() => setStamp(nowStamp()), 1000)
    return () => window.clearInterval(id)
  }, [open, customInvoice])

  const resetProductEntry = () => {
    setProductName('')
    setBuyingPrice(0)
    setSellingPrice(0)
    setQty(1)
    setEntryBarcode('')
  }

  const openForm = (custom: boolean) => {
    setCustomInvoice(custom)
    setMessage('')
    setLines([])
    resetProductEntry()
    setCategoryName(categories[0]?.name ?? '')
    setSupplier(suppliers[0]?.name ?? '')
    if (custom) {
      setCustomDate('')
      setCustomTime('')
    } else {
      setStamp(nowStamp())
    }
    setOpen(true)
  }

  const totalCost = useMemo(
    () => lines.reduce((s, l) => s + l.buyingPrice * l.qty, 0),
    [lines],
  )

  useEffect(() => {
    setPaidAmount(Number(totalCost.toFixed(2)))
  }, [totalCost])

  const suggestions = useMemo(() => {
    const q = productName.trim().toLowerCase()
    return products.filter((p) => {
      const matchCat = !categoryName || p.category === categoryName
      const matchQ = !q || p.name.toLowerCase().includes(q)
      return matchCat && matchQ
    })
  }, [products, productName, categoryName])

  const fillFromProduct = useCallback((product: Product) => {
    setProductName(product.name)
    setCategoryName(product.category)
    setBuyingPrice(product.cost)
    setSellingPrice(product.price)
    setQty(1)
    setEntryBarcode(product.barcode || '')
    setMessage(`Selected ${product.name} — set prices then click Add`)
  }, [])

  const addLineFromProduct = useCallback(
    (
      product: Product,
      overrides?: {
        qty?: number
        buyingPrice?: number
        sellingPrice?: number
        barcode?: string
      },
    ) => {
      const lineQty = Math.max(1, overrides?.qty ?? 1)
      const buy = overrides?.buyingPrice ?? product.cost
      const sell = overrides?.sellingPrice ?? product.price
      const code = overrides?.barcode ?? product.barcode ?? ''
      setLines((list) => {
        const existing = list.find((l) => l.productId === product.id)
        if (existing) {
          return list.map((l) =>
            l.productId === product.id
              ? {
                  ...l,
                  qty: l.qty + lineQty,
                  buyingPrice: buy,
                  sellingPrice: sell,
                  barcode: code || l.barcode,
                }
              : l,
          )
        }
        return [
          ...list,
          {
            productId: product.id,
            productName: product.name,
            sku: product.sku,
            category: product.category,
            qty: lineQty,
            unit: product.unit,
            buyingPrice: buy,
            sellingPrice: sell,
            barcode: code,
          },
        ]
      })
      resetProductEntry()
      setMessage(`Added ${product.name}`)
    },
    [],
  )

  const handleBarcodeScan = useCallback(
    (code: string) => {
      const product = useProductStore.getState().getByBarcode(code)
      if (!product) {
        setEntryBarcode(code)
        setMessage(`No product found for barcode "${code}" — enter details and Add`)
        return
      }
      fillFromProduct(product)
      setEntryBarcode(code)
    },
    [fillFromProduct],
  )

  const barcode = useBarcodeScan({
    enabled: open,
    onScan: handleBarcodeScan,
  })

  const addTypedProduct = () => {
    const name = productName.trim()
    if (!name) {
      setMessage('Enter a product name')
      return
    }
    if (!categoryName) {
      setMessage('Select a category')
      return
    }
    if (buyingPrice < 0 || sellingPrice < 0) {
      setMessage('Prices cannot be negative')
      return
    }
    const lineQty = Math.max(1, qty || 1)
    const existing = products.find(
      (p) =>
        p.name.toLowerCase() === name.toLowerCase() &&
        p.category === categoryName,
    )
    if (existing) {
      addLineFromProduct(existing, {
        qty: lineQty,
        buyingPrice,
        sellingPrice,
        barcode: entryBarcode.trim() || existing.barcode || '',
      })
      return
    }
    const productId = `p${Date.now()}`
    setLines((list) => [
      ...list,
      {
        productId,
        productName: name,
        sku: makeSku(name),
        category: categoryName,
        qty: lineQty,
        unit: 'pcs',
        buyingPrice,
        sellingPrice,
        barcode: entryBarcode.trim(),
      },
    ])
    resetProductEntry()
    setMessage(`Added ${name}`)
  }

  const updateLine = (productId: string, patch: Partial<StockInLine>) => {
    setLines((list) =>
      list.map((l) => (l.productId === productId ? { ...l, ...patch } : l)),
    )
  }

  const recordStockIn = () => {
    if (!supplier.trim()) {
      setMessage('Select a supplier')
      return
    }
    if (!lines.length) {
      setMessage('Add at least one product')
      return
    }
    if (lines.some((l) => !l.category)) {
      setMessage('Every line needs a category')
      return
    }
    if (customInvoice && (!customDate || !customTime)) {
      setMessage('Enter date and time for the custom invoice')
      return
    }
    const entry = addReceipt({
      supplier,
      items: lines,
      paidAmount,
      ...(customInvoice
        ? {
            date: displayDateFromIso(customDate),
            time: displayTimeFromInput(customTime),
            isoDate: customDate,
          }
        : {}),
    })
    if (entry) {
      upsertFromStockIn(entry.items)
      setMessage(`Stock in ${entry.id} recorded`)
      setLines([])
      setOpen(false)
      setCustomInvoice(false)
      setReceipt(entry)
      setReceiptOpen(true)
    }
  }

  return (
    <div>
      <PageHeader
        title="Stock In"
        subtitle="Receive products into warehouse with supplier pricing"
        actions={
          <>
            <Button variant="outline" onClick={() => openForm(true)}>
              Custom Invoice
            </Button>
            <Button onClick={() => openForm(false)}>New Stock In</Button>
          </>
        }
      />

      <div className="card-surface p-4 text-sm text-[var(--text-muted)]">
        {receipts.length} stock-in receipts recorded. Open{' '}
        <span className="font-medium text-[var(--text)]">Stock In Report</span> for
        full history, or start a new stock-in entry.
      </div>

      {open ? (
        <div className="fixed inset-0 z-[110] flex flex-col bg-[var(--body-bg)]">
          <div className="flex items-center justify-between border-b border-[var(--border-color)] bg-[var(--card-bg)] px-4 py-3">
            <div>
              <h2 className="text-lg font-bold text-[var(--text)]">
                {customInvoice ? 'Custom Stock In Invoice' : 'New Stock In'}
              </h2>
              <p className="text-sm text-[var(--text-muted)]">
                {customInvoice
                  ? 'Enter any past or current date/time for backdated stock-in entries'
                  : 'Fill supplier, products, and paid amount — date/time are live'}
              </p>
            </div>
            <Button
              variant="light"
              onClick={() => {
                setOpen(false)
                setCustomInvoice(false)
              }}
            >
              Close
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 md:p-6">
            <div className="mb-4 card-surface grid grid-cols-1 gap-4 p-4 md:grid-cols-3">
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium">Supplier Name</span>
                <select
                  value={supplier}
                  onChange={(e) => setSupplier(e.target.value)}
                  className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
                >
                  <option value="">Select supplier</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
              {customInvoice ? (
                <>
                  <label className="block space-y-1.5 text-sm">
                    <span className="font-medium">Date</span>
                    <input
                      type="date"
                      value={customDate}
                      onChange={(e) => setCustomDate(e.target.value)}
                      className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
                    />
                  </label>
                  <label className="block space-y-1.5 text-sm">
                    <span className="font-medium">Time</span>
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
                    <span className="font-medium">Date</span>
                    <input
                      readOnly
                      value={stamp.date}
                      className="h-10 w-full cursor-not-allowed rounded-[5px] border border-[var(--border-color)] bg-[var(--light)] px-3 text-[var(--text-muted)]"
                    />
                  </label>
                  <label className="block space-y-1.5 text-sm">
                    <span className="font-medium">Time</span>
                    <input
                      readOnly
                      value={stamp.time}
                      className="h-10 w-full cursor-not-allowed rounded-[5px] border border-[var(--border-color)] bg-[var(--light)] px-3 text-[var(--text-muted)]"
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
                      <span className="font-medium">Product Name</span>
                      <input
                        value={productName}
                        onChange={(e) => setProductName(e.target.value)}
                        className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
                        placeholder="Type product name"
                      />
                    </label>
                    <label className="block space-y-1.5 text-sm">
                      <span className="font-medium">Category</span>
                      <select
                        value={categoryName}
                        onChange={(e) => setCategoryName(e.target.value)}
                        className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
                      >
                        <option value="">Select category</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block space-y-1.5 text-sm">
                      <span className="font-medium">Buying Price</span>
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={buyingPrice}
                        onChange={(e) =>
                          setBuyingPrice(Number(e.target.value) || 0)
                        }
                        className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
                        placeholder="0.00"
                      />
                    </label>
                    <label className="block space-y-1.5 text-sm">
                      <span className="font-medium">Selling Price</span>
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={sellingPrice}
                        onChange={(e) =>
                          setSellingPrice(Number(e.target.value) || 0)
                        }
                        className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
                        placeholder="0.00"
                      />
                    </label>
                    <label className="block space-y-1.5 text-sm">
                      <span className="font-medium">Quantity</span>
                      <input
                        type="number"
                        min={1}
                        step={1}
                        value={qty}
                        onChange={(e) =>
                          setQty(Math.max(1, Number(e.target.value) || 1))
                        }
                        className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
                      />
                    </label>
                    <label className="block space-y-1.5 text-sm">
                      <span className="font-medium">
                        Barcode{' '}
                        <span className="font-normal text-[var(--text-muted)]">
                          (optional)
                        </span>
                      </span>
                      <input
                        value={entryBarcode}
                        onChange={(e) => setEntryBarcode(e.target.value)}
                        className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
                        placeholder="Scan or type barcode"
                      />
                    </label>
                  </div>
                  <div className="flex justify-end">
                    <Button type="button" onClick={addTypedProduct} className="h-10">
                      Add Product
                    </Button>
                  </div>
                  {!categories.length ? (
                    <p className="text-xs text-[var(--text-muted)]">
                      No categories yet — add some on the Categories page first.
                    </p>
                  ) : null}
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {!suggestions.length ? (
                    <div className="card-surface col-span-full flex h-28 items-center justify-center text-sm text-[var(--text-muted)]">
                      {products.length
                        ? 'No matching product suggestions'
                        : 'Stocked products will appear here as suggestions'}
                    </div>
                  ) : (
                    suggestions.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => fillFromProduct(p)}
                        className="card-surface p-3 text-left hover:border-primary"
                      >
                        <p className="text-sm font-medium">{p.name}</p>
                        <p className="text-xs text-[var(--text-muted)]">
                          {p.category} · Stock {p.stock}
                        </p>
                        <p className="mt-1 text-sm text-primary">
                          Buy {formatCurrency(p.cost)} · Sell{' '}
                          {formatCurrency(p.price)}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </div>

              <div className="xl:col-span-5">
                <div className="card-surface flex h-full flex-col">
                  <div className="border-b border-[var(--border-color)] px-4 py-3">
                    <h3 className="font-semibold">Stock Items ({lines.length})</h3>
                  </div>
                  <div className="flex-1 space-y-3 overflow-y-auto p-3">
                    {!lines.length ? (
                      <p className="py-8 text-center text-sm text-[var(--text-muted)]">
                        Type a product name or pick a suggestion
                      </p>
                    ) : (
                      lines.map((line) => (
                        <div
                          key={line.productId}
                          className="space-y-2 rounded-[5px] border border-[var(--border-color)] p-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-medium">{line.productName}</p>
                              <p className="text-xs text-[var(--text-muted)]">
                                {line.category} · {line.sku}
                              </p>
                            </div>
                            <button
                              type="button"
                              className="text-danger"
                              onClick={() =>
                                setLines((list) =>
                                  list.filter((l) => l.productId !== line.productId),
                                )
                              }
                            >
                              <IconTrash size={16} />
                            </button>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              className="flex h-7 w-7 items-center justify-center rounded-[5px] bg-[var(--light)]"
                              onClick={() =>
                                updateLine(line.productId, {
                                  qty: Math.max(1, line.qty - 1),
                                })
                              }
                            >
                              <IconMinus size={14} />
                            </button>
                            <span className="w-8 text-center text-sm">{line.qty}</span>
                            <button
                              type="button"
                              className="flex h-7 w-7 items-center justify-center rounded-[5px] bg-[var(--light)]"
                              onClick={() =>
                                updateLine(line.productId, { qty: line.qty + 1 })
                              }
                            >
                              <IconPlus size={14} />
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <label className="space-y-1 text-xs">
                              <span className="font-medium">Buying Price</span>
                              <input
                                type="number"
                                min={0}
                                step="0.01"
                                value={line.buyingPrice}
                                onChange={(e) =>
                                  updateLine(line.productId, {
                                    buyingPrice: Number(e.target.value) || 0,
                                  })
                                }
                                className="h-9 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-2 outline-none focus:border-primary"
                              />
                            </label>
                            <label className="space-y-1 text-xs">
                              <span className="font-medium">Selling Price</span>
                              <input
                                type="number"
                                min={0}
                                step="0.01"
                                value={line.sellingPrice}
                                onChange={(e) =>
                                  updateLine(line.productId, {
                                    sellingPrice: Number(e.target.value) || 0,
                                  })
                                }
                                className="h-9 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-2 outline-none focus:border-primary"
                              />
                            </label>
                          </div>
                          <label className="space-y-1 text-xs">
                            <span className="font-medium">
                              Barcode{' '}
                              <span className="font-normal text-[var(--text-muted)]">
                                (optional)
                              </span>
                            </span>
                            <input
                              value={line.barcode || ''}
                              onChange={(e) =>
                                updateLine(line.productId, {
                                  barcode: e.target.value,
                                })
                              }
                              placeholder="Scan or type barcode"
                              className="h-9 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-2 outline-none focus:border-primary"
                            />
                          </label>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="space-y-3 border-t border-[var(--border-color)] p-4">
                    <div className="flex justify-between text-base font-bold">
                      <span>Total Cost</span>
                      <span className="text-primary">{formatCurrency(totalCost)}</span>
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
                        {formatCurrency(Math.max(0, totalCost - paidAmount))}
                      </span>
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <Button variant="light" onClick={() => setLines([])}>
                        Clear
                      </Button>
                      <Button onClick={recordStockIn} disabled={!lines.length}>
                        Record Stock In
                      </Button>
                    </div>
                    {message ? (
                      <p
                        className={`text-center text-sm ${
                          message.startsWith('Added') ||
                          message.includes('recorded')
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
          </div>
        </div>
      ) : null}

      <ReceiptModal
        open={receiptOpen}
        onClose={() => setReceiptOpen(false)}
        kind="stock-in"
        stockIn={receipt}
        title="Stock In Invoice"
      />
    </div>
  )
}
