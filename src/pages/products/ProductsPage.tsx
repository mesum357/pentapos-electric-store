import { IconEdit, IconPlus, IconPrinter, IconQrcode, IconTrash } from '@tabler/icons-react'
import QRCode from 'qrcode'
import { useMemo, useState } from 'react'
import type { Product } from '@/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Modal } from '@/components/ui/Modal'
import { SearchInput } from '@/components/ui/SearchInput'
import { formatCurrency } from '@/lib/format'
import { useCategoryStore } from '@/store/useCategoryStore'
import { useProductStore } from '@/store/useProductStore'

const emptyForm = {
  name: '',
  sku: '',
  brand: '',
  category: '',
  price: 0,
  cost: 0,
  stock: 0,
  barcode: '',
  status: 'active' as Product['status'],
}

export function ProductsPage() {
  const items = useProductStore((s) => s.products)
  const categories = useCategoryStore((s) => s.categories)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [qrOpen, setQrOpen] = useState(false)
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [qrError, setQrError] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        (p.barcode || '').toLowerCase().includes(q),
    )
  }, [items, query])

  const openCreate = () => {
    setEditing(null)
    setForm({
      ...emptyForm,
      category: categories[0]?.name ?? '',
    })
    setQrError('')
    setOpen(true)
  }

  const openEdit = (product: Product) => {
    setEditing(product)
    setForm({
      name: product.name,
      sku: product.sku,
      brand: product.brand,
      category: product.category,
      price: product.price,
      cost: product.cost,
      stock: product.stock,
      barcode: product.barcode || '',
      status: product.status,
    })
    setQrError('')
    setOpen(true)
  }

  const save = () => {
    if (!form.name.trim()) return
    if (!form.category) return
    if (editing) {
      useProductStore.setState((s) => ({
        products: s.products.map((p) =>
          p.id === editing.id
            ? {
                ...p,
                ...form,
                barcode: form.barcode.trim() || undefined,
                status: form.stock <= 0 ? 'out_of_stock' : form.status,
              }
            : p,
        ),
      }))
    } else {
      const id = `p${Date.now()}`
      const entry: Product = {
        id,
        name: form.name.trim(),
        sku: form.sku.trim() || `SKU-${id.slice(-6).toUpperCase()}`,
        brand: form.brand.trim(),
        category: form.category,
        price: form.price,
        cost: form.cost,
        stock: form.stock,
        status: form.stock <= 0 ? 'out_of_stock' : form.status,
        image: `https://picsum.photos/seed/${encodeURIComponent(form.name.trim())}/200/200`,
        unit: 'pcs',
        barcode: form.barcode.trim() || undefined,
      }
      useProductStore.setState((s) => ({
        products: [entry, ...s.products],
      }))
    }
    useProductStore.getState().syncCategoryCounts()
    setOpen(false)
    setEditing(null)
  }

  const createQr = async () => {
    setQrError('')
    const payload =
      form.barcode.trim() ||
      form.sku.trim() ||
      editing?.id ||
      ''
    if (!payload) {
      setQrError('Enter a barcode or SKU first to create a QR code.')
      return
    }
    try {
      const url = await QRCode.toDataURL(
        JSON.stringify({
          type: 'product',
          id: editing?.id,
          name: form.name,
          sku: form.sku,
          barcode: form.barcode.trim() || null,
          code: payload,
        }),
        {
          width: 320,
          margin: 2,
          errorCorrectionLevel: 'M',
        },
      )
      setQrDataUrl(url)
      setQrOpen(true)
    } catch {
      setQrError('Could not generate QR code.')
    }
  }

  const printQr = () => {
    window.print()
  }

  const columns: Column<Product>[] = [
    {
      key: 'product',
      header: 'Product',
      render: (row) => (
        <div className="flex items-center gap-3">
          <img src={row.image} alt="" className="h-10 w-10 rounded-[5px] object-cover" />
          <div>
            <p className="font-medium text-[var(--text)]">{row.name}</p>
            <p className="text-xs text-[var(--text-muted)]">{row.sku}</p>
          </div>
        </div>
      ),
    },
    { key: 'brand', header: 'Brand', render: (row) => row.brand },
    { key: 'category', header: 'Category', render: (row) => row.category },
    {
      key: 'barcode',
      header: 'Barcode',
      render: (row) => row.barcode || '—',
    },
    {
      key: 'cost',
      header: 'Buying Price',
      render: (row) => formatCurrency(row.cost),
    },
    {
      key: 'price',
      header: 'Selling Price',
      render: (row) => formatCurrency(row.price),
    },
    { key: 'stock', header: 'Stock', render: (row) => row.stock },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge
          variant={
            row.status === 'active'
              ? 'success'
              : row.status === 'out_of_stock'
                ? 'danger'
                : 'muted'
          }
        >
          {row.status.replace('_', ' ')}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex gap-1">
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-[5px] bg-[var(--light)] text-primary"
            onClick={() => openEdit(row)}
          >
            <IconEdit size={16} />
          </button>
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-[5px] bg-[var(--light)] text-danger"
            onClick={() => {
              useProductStore.setState((s) => ({
                products: s.products.filter((p) => p.id !== row.id),
              }))
              useProductStore.getState().syncCategoryCounts()
            }}
          >
            <IconTrash size={16} />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Products"
        subtitle="Electronics, wiring, and parts catalog"
        actions={
          <Button onClick={openCreate}>
            <IconPlus size={16} /> Add Product
          </Button>
        }
      />

      <div className="mb-4 card-surface p-3">
        <SearchInput
          placeholder="Search products, SKU, barcode..."
          showShortcut={false}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="max-w-md"
        />
      </div>

      <DataTable columns={columns} data={filtered} rowKey={(r) => r.id} />

      <Modal
        open={open}
        onClose={() => {
          setOpen(false)
          setEditing(null)
        }}
        title={editing ? 'Edit Product' : 'Add Product'}
        footer={
          <>
            <Button
              variant="light"
              onClick={() => {
                setOpen(false)
                setEditing(null)
              }}
            >
              Cancel
            </Button>
            <Button onClick={save}>{editing ? 'Update' : 'Save'}</Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {(
            [
              ['name', 'Name'],
              ['sku', 'SKU'],
              ['brand', 'Brand'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="space-y-1 text-sm sm:col-span-2">
              <span className="font-medium">{label}</span>
              <input
                value={form[key]}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
              />
            </label>
          ))}
          <label className="space-y-1 text-sm">
            <span className="font-medium">Category</span>
            <select
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium">Status</span>
            <select
              value={form.status}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  status: e.target.value as Product['status'],
                }))
              }
              className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="out_of_stock">Out of stock</option>
            </select>
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium">Buying Price</span>
            <input
              type="number"
              min={0}
              step="0.01"
              value={form.cost}
              onChange={(e) =>
                setForm((f) => ({ ...f, cost: Number(e.target.value) || 0 }))
              }
              className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium">Selling Price</span>
            <input
              type="number"
              min={0}
              step="0.01"
              value={form.price}
              onChange={(e) =>
                setForm((f) => ({ ...f, price: Number(e.target.value) || 0 }))
              }
              className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
            />
          </label>
          <label className="space-y-1 text-sm sm:col-span-2">
            <span className="font-medium">
              Barcode <span className="font-normal text-[var(--text-muted)]">(optional)</span>
            </span>
            <input
              value={form.barcode}
              onChange={(e) =>
                setForm((f) => ({ ...f, barcode: e.target.value }))
              }
              placeholder="Scan or type barcode"
              className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
            />
          </label>
          <label className="space-y-1 text-sm sm:col-span-2">
            <span className="font-medium">Stock</span>
            <input
              type="number"
              value={form.stock}
              onChange={(e) =>
                setForm((f) => ({ ...f, stock: Number(e.target.value) || 0 }))
              }
              className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
            />
          </label>

          {qrError ? (
            <p className="text-sm text-danger sm:col-span-2">{qrError}</p>
          ) : null}

          <div className="sm:col-span-2">
            <Button type="button" variant="outline" onClick={() => void createQr()}>
              <IconQrcode size={16} /> Create QR Code
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        title="Product QR Code"
        footer={
          <>
            <Button variant="light" onClick={() => setQrOpen(false)}>
              Close
            </Button>
            <Button onClick={printQr}>
              <IconPrinter size={16} /> Print QR
            </Button>
          </>
        }
      >
        <div className="product-qr-print flex flex-col items-center gap-3 text-center">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt="Product QR"
              className="h-56 w-56 rounded-[5px] border border-[var(--border-color)] bg-white p-2"
            />
          ) : null}
          <div>
            <p className="font-semibold text-[var(--text)]">{form.name}</p>
            <p className="text-sm text-[var(--text-muted)]">SKU: {form.sku}</p>
            {form.barcode ? (
              <p className="text-sm text-[var(--text-muted)]">
                Barcode: {form.barcode}
              </p>
            ) : null}
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Print and place this QR on the product packaging.
          </p>
        </div>
      </Modal>
    </div>
  )
}
