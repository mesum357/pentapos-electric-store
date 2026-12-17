import { IconReceipt } from '@tabler/icons-react'
import { useMemo, useState } from 'react'
import type { Order } from '@/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { ReceiptModal } from '@/components/receipts/ReceiptModal'
import { Badge } from '@/components/ui/Badge'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { formatCurrency } from '@/lib/format'
import { usePosStore } from '@/store/usePosStore'

const months = [
  { value: '', label: 'All months' },
  { value: '01', label: 'January' },
  { value: '02', label: 'February' },
  { value: '03', label: 'March' },
  { value: '04', label: 'April' },
  { value: '05', label: 'May' },
  { value: '06', label: 'June' },
  { value: '07', label: 'July' },
  { value: '08', label: 'August' },
  { value: '09', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' },
]

export function SalesReportPage() {
  const orders = usePosStore((s) => s.orders)
  const [date, setDate] = useState('')
  const [month, setMonth] = useState('')
  const [name, setName] = useState('')
  const [receipt, setReceipt] = useState<Order | null>(null)
  const [receiptOpen, setReceiptOpen] = useState(false)

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (o.status === 'cancelled') return false
      if (date && o.isoDate !== date) return false
      if (month && !o.isoDate.slice(5, 7).includes(month)) return false
      if (name.trim()) {
        const q = name.trim().toLowerCase()
        if (!o.customer.toLowerCase().includes(q) && !o.id.toLowerCase().includes(q)) {
          return false
        }
      }
      return true
    })
  }, [orders, date, month, name])

  const totalSales = filtered.reduce((s, o) => s + o.total, 0)
  const totalPaid = filtered.reduce((s, o) => s + o.paidAmount, 0)
  const totalRemaining = filtered.reduce((s, o) => s + o.remaining, 0)

  const columns: Column<Order>[] = [
    {
      key: 'id',
      header: 'Sale ID',
      render: (row) => <span className="font-medium text-primary">{row.id}</span>,
    },
    { key: 'customer', header: 'Customer', render: (row) => row.customer },
    {
      key: 'when',
      header: 'Date / Time',
      render: (row) => (
        <span>
          {row.date} · {row.time}
        </span>
      ),
    },
    {
      key: 'items',
      header: 'Items',
      render: (row) => row.items.map((i) => `${i.name} ×${i.qty}`).join(', '),
    },
    {
      key: 'total',
      header: 'Total',
      render: (row) => formatCurrency(row.total),
    },
    {
      key: 'paid',
      header: 'Paid',
      render: (row) => formatCurrency(row.paidAmount),
    },
    {
      key: 'remaining',
      header: 'Remaining',
      render: (row) => formatCurrency(row.remaining),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge
          variant={
            row.status === 'completed'
              ? 'success'
              : row.status === 'pending'
                ? 'warning'
                : 'muted'
          }
        >
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'receipt',
      header: 'Receipt',
      render: (row) => (
        <button
          type="button"
          className="inline-flex h-8 items-center gap-1 rounded-[5px] bg-[var(--light)] px-2 text-xs font-medium text-primary"
          onClick={() => {
            setReceipt(row)
            setReceiptOpen(true)
          }}
        >
          <IconReceipt size={14} /> View Invoice
        </button>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Sales Report"
        subtitle="Browse recorded sales with date, month, and customer filters"
      />

      <div className="mb-4 card-surface grid grid-cols-1 gap-3 p-4 md:grid-cols-3">
        <label className="block space-y-1 text-sm">
          <span className="font-medium">Date</span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="font-medium">Month</span>
          <select
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
          >
            {months.map((m) => (
              <option key={m.value || 'all'} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1 text-sm">
          <span className="font-medium">Name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Customer or sale ID"
            className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
          />
        </label>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card-surface p-4">
          <p className="text-sm text-[var(--text-muted)]">Sales Total</p>
          <p className="text-2xl font-bold text-primary">{formatCurrency(totalSales)}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-sm text-[var(--text-muted)]">Paid</p>
          <p className="text-2xl font-bold text-success">{formatCurrency(totalPaid)}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-sm text-[var(--text-muted)]">Remaining</p>
          <p className="text-2xl font-bold text-warning">
            {formatCurrency(totalRemaining)}
          </p>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(r) => r.id}
        emptyTitle="No sales match these filters"
      />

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
