import { IconPlus } from '@tabler/icons-react'
import { useMemo, useState } from 'react'
import type { Expense } from '@/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Modal } from '@/components/ui/Modal'
import { SearchInput } from '@/components/ui/SearchInput'
import { expenses as seed } from '@/data/expenses'
import { formatCurrency } from '@/lib/format'

const categories: Expense['category'][] = [
  'Rent',
  'Utilities',
  'Transport',
  'Salaries',
  'Maintenance',
  'Misc',
]

export function ExpensesPage() {
  const [rows, setRows] = useState(seed)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    title: '',
    category: 'Utilities' as Expense['category'],
    amount: 0,
    vendor: '',
    payment: 'cash' as Expense['payment'],
    notes: '',
  })

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rows
    return rows.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.vendor.toLowerCase().includes(q),
    )
  }, [rows, query])

  const total = rows.reduce((s, r) => s + r.amount, 0)
  const pending = rows
    .filter((r) => r.status === 'pending')
    .reduce((s, r) => s + r.amount, 0)

  const save = () => {
    if (!form.title || form.amount <= 0) return
    const now = new Date()
    const entry: Expense = {
      id: `EXP-${900 + rows.length + 1}`,
      title: form.title,
      category: form.category,
      amount: form.amount,
      date: now.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      vendor: form.vendor || 'Vendor',
      payment: form.payment,
      notes: form.notes,
      status: 'paid',
    }
    setRows((list) => [entry, ...list])
    setOpen(false)
    setForm({
      title: '',
      category: 'Utilities',
      amount: 0,
      vendor: '',
      payment: 'cash',
      notes: '',
    })
  }

  const columns: Column<Expense>[] = [
    {
      key: 'id',
      header: 'ID',
      render: (row) => <span className="font-medium text-primary">{row.id}</span>,
    },
    {
      key: 'title',
      header: 'Expense',
      render: (row) => (
        <div>
          <p className="font-medium">{row.title}</p>
          <p className="text-xs text-[var(--text-muted)]">{row.notes}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => <Badge variant="muted">{row.category}</Badge>,
    },
    { key: 'vendor', header: 'Vendor', render: (row) => row.vendor },
    { key: 'date', header: 'Date', render: (row) => row.date },
    {
      key: 'amount',
      header: 'Amount',
      render: (row) => (
        <span className="font-semibold">{formatCurrency(row.amount)}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.status === 'paid' ? 'success' : 'warning'}>
          {row.status}
        </Badge>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Expenses"
        subtitle="Store operating costs for the electric retail business"
        actions={
          <Button onClick={() => setOpen(true)}>
            <IconPlus size={16} /> Add Expense
          </Button>
        }
      />
      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="card-surface p-4">
          <p className="text-sm text-[var(--text-muted)]">Total Expenses</p>
          <p className="text-2xl font-bold text-danger">{formatCurrency(total)}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-sm text-[var(--text-muted)]">Pending</p>
          <p className="text-2xl font-bold text-warning">{formatCurrency(pending)}</p>
        </div>
      </div>
      <div className="mb-4 card-surface p-3">
        <SearchInput
          placeholder="Search expenses..."
          showShortcut={false}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="max-w-md"
        />
      </div>
      <DataTable columns={columns} data={filtered} rowKey={(r) => r.id} />

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add Expense"
        footer={
          <>
            <Button variant="light" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save}>Save</Button>
          </>
        }
      >
        <div className="space-y-3">
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Title</span>
            <input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Category</span>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    category: e.target.value as Expense['category'],
                  }))
                }
                className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
              >
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Amount</span>
              <input
                type="number"
                value={form.amount}
                onChange={(e) =>
                  setForm((f) => ({ ...f, amount: Number(e.target.value) || 0 }))
                }
                className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
              />
            </label>
          </div>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Vendor</span>
            <input
              value={form.vendor}
              onChange={(e) => setForm((f) => ({ ...f, vendor: e.target.value }))}
              className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Notes</span>
            <textarea
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              className="min-h-20 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 py-2 outline-none focus:border-primary"
            />
          </label>
        </div>
      </Modal>
    </div>
  )
}
