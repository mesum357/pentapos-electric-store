import { useMemo, useState } from 'react'
import type { Product } from '@/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge } from '@/components/ui/Badge'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { SearchInput } from '@/components/ui/SearchInput'
import { useProductStore } from '@/store/useProductStore'

export function InventoryPage() {
  const products = useProductStore((s) => s.products)
  const [query, setQuery] = useState('')
  const lowStock = products.filter((p) => p.stock > 0 && p.stock < 20).length
  const out = products.filter((p) => p.stock <= 0).length

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return products
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q),
    )
  }, [query, products])

  const columns: Column<Product>[] = [
    {
      key: 'sku',
      header: 'SKU',
      render: (row) => <span className="font-medium">{row.sku}</span>,
    },
    { key: 'name', header: 'Product', render: (row) => row.name },
    { key: 'category', header: 'Category', render: (row) => row.category },
    {
      key: 'stock',
      header: 'On Hand',
      render: (row) => (
        <span className={row.stock < 20 ? 'font-semibold text-warning' : ''}>
          {row.stock} {row.unit}
        </span>
      ),
    },
    {
      key: 'alert',
      header: 'Alert',
      render: (row) =>
        row.stock <= 0 ? (
          <Badge variant="danger">Out of stock</Badge>
        ) : row.stock < 20 ? (
          <Badge variant="warning">Low stock</Badge>
        ) : (
          <Badge variant="success">Healthy</Badge>
        ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Inventory"
        subtitle="On-hand electrical stock levels and low-stock alerts"
      />

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card-surface p-4">
          <p className="text-sm text-[var(--text-muted)]">SKUs Tracked</p>
          <p className="text-2xl font-bold text-[var(--text)]">{products.length}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-sm text-[var(--text-muted)]">Low Stock</p>
          <p className="text-2xl font-bold text-warning">{lowStock}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-sm text-[var(--text-muted)]">Out of Stock</p>
          <p className="text-2xl font-bold text-danger">{out}</p>
        </div>
      </div>

      <div className="mb-4 card-surface p-3">
        <SearchInput
          placeholder="Search inventory..."
          showShortcut={false}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="max-w-md"
        />
      </div>

      <DataTable columns={columns} data={filtered} rowKey={(r) => r.id} />
    </div>
  )
}
