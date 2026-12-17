import { PageHeader } from '@/components/layout/PageHeader'
import { Badge } from '@/components/ui/Badge'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { DateRangePicker } from '@/components/ui/DateRangePicker'
import { useProductStore } from '@/store/useProductStore'
import { stockMovements } from '@/data/stock'
import { formatCurrency } from '@/lib/format'

interface StockRow {
  id: string
  name: string
  sku: string
  category: string
  stock: number
  unit: string
  value: number
  inQty: number
  outQty: number
  status: 'healthy' | 'low' | 'out'
}

export function StockReportPage() {
  const products = useProductStore((s) => s.products)
  const rows: StockRow[] = products.map((p) => {
    const inQty = stockMovements
      .filter((m) => m.productId === p.id && m.type === 'in')
      .reduce((s, m) => s + m.qty, 0)
    const outQty = stockMovements
      .filter((m) => m.productId === p.id && m.type === 'out')
      .reduce((s, m) => s + m.qty, 0)
    return {
      id: p.id,
      name: p.name,
      sku: p.sku,
      category: p.category,
      stock: p.stock,
      unit: p.unit,
      value: p.stock * p.cost,
      inQty,
      outQty,
      status: p.stock <= 0 ? 'out' : p.stock < 20 ? 'low' : 'healthy',
    }
  })

  const totalValue = rows.reduce((s, r) => s + r.value, 0)
  const low = rows.filter((r) => r.status === 'low').length
  const out = rows.filter((r) => r.status === 'out').length
  const totalIn = stockMovements
    .filter((m) => m.type === 'in')
    .reduce((s, m) => s + m.qty, 0)
  const totalOut = stockMovements
    .filter((m) => m.type === 'out')
    .reduce((s, m) => s + m.qty, 0)

  const columns: Column<StockRow>[] = [
    {
      key: 'product',
      header: 'Product',
      render: (row) => (
        <div>
          <p className="font-medium">{row.name}</p>
          <p className="text-xs text-[var(--text-muted)]">{row.sku}</p>
        </div>
      ),
    },
    { key: 'category', header: 'Category', render: (row) => row.category },
    {
      key: 'stock',
      header: 'On Hand',
      render: (row) => (
        <span>
          {row.stock} {row.unit}
        </span>
      ),
    },
    {
      key: 'in',
      header: 'In (period)',
      render: (row) => <span className="text-success">+{row.inQty}</span>,
    },
    {
      key: 'out',
      header: 'Out (period)',
      render: (row) => <span className="text-danger">-{row.outQty}</span>,
    },
    {
      key: 'value',
      header: 'Stock Value',
      render: (row) => formatCurrency(row.value),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge
          variant={
            row.status === 'healthy'
              ? 'success'
              : row.status === 'low'
                ? 'warning'
                : 'danger'
          }
        >
          {row.status}
        </Badge>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Stock Report"
        subtitle="Product inventory valuation and movement summary"
        actions={<DateRangePicker />}
      />

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="card-surface p-4">
          <p className="text-sm text-[var(--text-muted)]">Stock Value</p>
          <p className="text-2xl font-bold text-primary">{formatCurrency(totalValue)}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-sm text-[var(--text-muted)]">Total Stock In</p>
          <p className="text-2xl font-bold text-success">{totalIn}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-sm text-[var(--text-muted)]">Total Stock Out</p>
          <p className="text-2xl font-bold text-orange">{totalOut}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-sm text-[var(--text-muted)]">Alerts</p>
          <p className="text-2xl font-bold">
            {low} low · {out} out
          </p>
        </div>
      </div>

      <DataTable columns={columns} data={rows} rowKey={(r) => r.id} />
    </div>
  )
}
