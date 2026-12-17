import { IconEye } from '@tabler/icons-react'
import { useMemo, useState } from 'react'
import type { Invoice } from '@/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Modal } from '@/components/ui/Modal'
import { SearchInput } from '@/components/ui/SearchInput'
import { invoices as seed } from '@/data/invoices'
import { formatCurrency } from '@/lib/format'

export function InvoicesPage() {
  const [rows] = useState(seed)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Invoice | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rows
    return rows.filter(
      (r) =>
        r.id.toLowerCase().includes(q) ||
        r.customer.toLowerCase().includes(q) ||
        r.status.includes(q),
    )
  }, [rows, query])

  const unpaid = rows
    .filter((r) => r.status === 'unpaid' || r.status === 'overdue' || r.status === 'partial')
    .reduce((s, r) => s + r.total, 0)

  const columns: Column<Invoice>[] = [
    {
      key: 'id',
      header: 'Invoice',
      render: (row) => <span className="font-medium text-primary">{row.id}</span>,
    },
    { key: 'customer', header: 'Customer', render: (row) => row.customer },
    { key: 'date', header: 'Issued', render: (row) => row.date },
    { key: 'due', header: 'Due', render: (row) => row.dueDate },
    { key: 'items', header: 'Items', render: (row) => row.items },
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
            row.status === 'paid'
              ? 'success'
              : row.status === 'overdue'
                ? 'danger'
                : row.status === 'partial'
                  ? 'warning'
                  : 'info'
          }
        >
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'View',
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
      <PageHeader
        title="Invoices"
        subtitle="Customer invoices for electrical sales and installations"
      />
      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card-surface p-4">
          <p className="text-sm text-[var(--text-muted)]">Total Invoices</p>
          <p className="text-2xl font-bold">{rows.length}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-sm text-[var(--text-muted)]">Outstanding</p>
          <p className="text-2xl font-bold text-warning">{formatCurrency(unpaid)}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-sm text-[var(--text-muted)]">Paid</p>
          <p className="text-2xl font-bold text-success">
            {rows.filter((r) => r.status === 'paid').length}
          </p>
        </div>
      </div>
      <div className="mb-4 card-surface p-3">
        <SearchInput
          placeholder="Search invoices..."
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
        title={selected ? selected.id : 'Invoice'}
        footer={
          <Button variant="light" onClick={() => setSelected(null)}>
            Close
          </Button>
        }
      >
        {selected ? (
          <div className="space-y-2 text-sm">
            <p>
              <span className="text-[var(--text-muted)]">Customer:</span> {selected.customer}
            </p>
            <p>
              <span className="text-[var(--text-muted)]">Issued:</span> {selected.date}
            </p>
            <p>
              <span className="text-[var(--text-muted)]">Due:</span> {selected.dueDate}
            </p>
            <p>
              <span className="text-[var(--text-muted)]">Items:</span> {selected.items}
            </p>
            <p>
              <span className="text-[var(--text-muted)]">Subtotal:</span>{' '}
              {formatCurrency(selected.subtotal)}
            </p>
            <p>
              <span className="text-[var(--text-muted)]">Tax:</span>{' '}
              {formatCurrency(selected.tax)}
            </p>
            <p className="text-base font-bold text-primary">
              Total {formatCurrency(selected.total)}
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
