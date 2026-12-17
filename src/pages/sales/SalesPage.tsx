import { IconEye } from '@tabler/icons-react'
import { useMemo, useState } from 'react'
import type { Order } from '@/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Modal } from '@/components/ui/Modal'
import { SearchInput } from '@/components/ui/SearchInput'
import { formatCurrency } from '@/lib/format'
import { usePosStore } from '@/store/usePosStore'

export function SalesPage() {
  const orders = usePosStore((s) => s.orders)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Order | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return orders
    return orders.filter(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        o.customer.toLowerCase().includes(q) ||
        o.status.includes(q),
    )
  }, [orders, query])

  const columns: Column<Order>[] = [
    {
      key: 'id',
      header: 'Order ID',
      render: (row) => <span className="font-medium text-primary">{row.id}</span>,
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (row) => (
        <div className="flex items-center gap-2">
          <img
            src={row.customerAvatar}
            alt=""
            className="h-8 w-8 rounded-full object-cover"
          />
          {row.customer}
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Date',
      render: (row) => (
        <span>
          {row.date} · {row.time}
        </span>
      ),
    },
    {
      key: 'payment',
      header: 'Payment',
      render: (row) => <span className="capitalize">{row.payment}</span>,
    },
    {
      key: 'total',
      header: 'Total',
      render: (row) => formatCurrency(row.total),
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
                : row.status === 'cancelled'
                  ? 'danger'
                  : 'muted'
          }
        >
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Invoice',
      render: (row) => (
        <button
          type="button"
          className="flex h-8 w-8 items-center justify-center rounded-[5px] bg-[var(--light)] text-primary"
          onClick={() => setSelected(row)}
        >
          <IconEye size={16} />
        </button>
      ),
    },
  ]

  return (
    <div>
      <PageHeader title="Sales & Orders" subtitle="Invoices, payments, and order status" />
      <div className="mb-4 card-surface p-3">
        <SearchInput
          placeholder="Search orders..."
          showShortcut={false}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="max-w-md"
        />
      </div>
      <DataTable columns={columns} data={filtered} rowKey={(r) => r.id} />

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? `Invoice ${selected.id}` : 'Invoice'}
        footer={
          <Button variant="light" onClick={() => setSelected(null)}>
            Close
          </Button>
        }
      >
        {selected ? (
          <div className="space-y-3 text-sm">
            <p>
              <span className="text-[var(--text-muted)]">Customer:</span>{' '}
              {selected.customer}
            </p>
            <p>
              <span className="text-[var(--text-muted)]">Date:</span> {selected.date}{' '}
              {selected.time}
            </p>
            <ul className="divide-y divide-[var(--border-color)] rounded-[5px] border border-[var(--border-color)]">
              {selected.items.map((item) => (
                <li
                  key={item.productId}
                  className="flex items-center justify-between px-3 py-2"
                >
                  <span>
                    {item.name} × {item.qty}
                  </span>
                  <span>{formatCurrency(item.price * item.qty)}</span>
                </li>
              ))}
            </ul>
            <p className="text-right text-base font-bold text-primary">
              Total {formatCurrency(selected.total)}
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
