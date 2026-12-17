import { IconEye } from '@tabler/icons-react'
import { useMemo, useState } from 'react'
import type { Customer } from '@/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Modal } from '@/components/ui/Modal'
import { SearchInput } from '@/components/ui/SearchInput'
import { customers } from '@/data/customers'
import { formatCurrency } from '@/lib/format'
import { usePosStore } from '@/store/usePosStore'

export function CustomersPage() {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Customer | null>(null)
  const orders = usePosStore((s) => s.orders)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return customers
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q),
    )
  }, [query])

  const history = selected
    ? orders.filter((o) => o.customer === selected.name)
    : []

  const columns: Column<Customer>[] = [
    {
      key: 'customer',
      header: 'Customer',
      render: (row) => (
        <div className="flex items-center gap-3">
          <img src={row.avatar} alt="" className="h-10 w-10 rounded-full object-cover" />
          <div>
            <p className="font-medium text-[var(--text)]">{row.name}</p>
            <p className="text-xs text-[var(--text-muted)]">{row.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'phone', header: 'Phone', render: (row) => row.phone },
    { key: 'city', header: 'City', render: (row) => row.city },
    { key: 'orders', header: 'Orders', render: (row) => row.orders },
    {
      key: 'spent',
      header: 'Spent',
      render: (row) => formatCurrency(row.spent),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'active' ? 'success' : 'muted'}>
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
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
        title="Customers"
        subtitle="Retail accounts, balances, and purchase history"
      />
      <div className="mb-4 card-surface p-3">
        <SearchInput
          placeholder="Search customers..."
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
        title={selected?.name ?? 'Customer'}
        size="lg"
        footer={
          <Button variant="light" onClick={() => setSelected(null)}>
            Close
          </Button>
        }
      >
        {selected ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <p>
                <span className="text-[var(--text-muted)]">Phone:</span> {selected.phone}
              </p>
              <p>
                <span className="text-[var(--text-muted)]">City:</span> {selected.city}
              </p>
              <p>
                <span className="text-[var(--text-muted)]">Balance:</span>{' '}
                {formatCurrency(selected.balance)}
              </p>
              <p>
                <span className="text-[var(--text-muted)]">Joined:</span> {selected.joined}
              </p>
            </div>
            <div>
              <h4 className="mb-2 font-semibold">Recent Orders</h4>
              {history.length ? (
                <ul className="space-y-2">
                  {history.map((o) => (
                    <li
                      key={o.id}
                      className="flex items-center justify-between rounded-[5px] border border-[var(--border-color)] px-3 py-2 text-sm"
                    >
                      <span>
                        {o.id} · {o.date}
                      </span>
                      <span className="font-medium">{formatCurrency(o.total)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[var(--text-muted)]">No orders yet</p>
              )}
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  )
}
