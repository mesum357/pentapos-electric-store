import { IconPlus } from '@tabler/icons-react'
import { useMemo, useState } from 'react'
import type { StockMovement } from '@/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Modal } from '@/components/ui/Modal'
import { SearchInput } from '@/components/ui/SearchInput'
import { useProductStore } from '@/store/useProductStore'
import { stockMovements as seed } from '@/data/stock'

const reasons = ['POS sale', 'Damaged / write-off', 'Transfer', 'Return to supplier']

export function StockOutPage() {
  const products = useProductStore((s) => s.products)
  const [rows, setRows] = useState(seed.filter((m) => m.type === 'out'))
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    productId: '',
    qty: 1,
    reference: '',
    reason: reasons[0],
  })

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rows
    return rows.filter(
      (r) =>
        r.productName.toLowerCase().includes(q) ||
        r.sku.toLowerCase().includes(q) ||
        r.reference.toLowerCase().includes(q) ||
        r.reason.toLowerCase().includes(q),
    )
  }, [rows, query])

  const save = () => {
    const product = products.find((p) => p.id === form.productId)
    if (!product || form.qty <= 0) return
    const now = new Date()
    const entry: StockMovement = {
      id: `SO-${3100 + rows.length + 1}`,
      type: 'out',
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      qty: form.qty,
      unit: product.unit,
      reference: form.reference || `ADJ-${200 + rows.length}`,
      reason: form.reason,
      date: now.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      time: now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      handledBy: 'Admin',
    }
    setRows((list) => [entry, ...list])
    setOpen(false)
  }

  const columns: Column<StockMovement>[] = [
    {
      key: 'id',
      header: 'Entry',
      render: (row) => <span className="font-medium text-orange">{row.id}</span>,
    },
    {
      key: 'product',
      header: 'Appliance',
      render: (row) => (
        <div>
          <p className="font-medium">{row.productName}</p>
          <p className="text-xs text-[var(--text-muted)]">{row.sku}</p>
        </div>
      ),
    },
    {
      key: 'qty',
      header: 'Qty Out',
      render: (row) => (
        <Badge variant="danger">
          -{row.qty} {row.unit}
        </Badge>
      ),
    },
    { key: 'reason', header: 'Reason', render: (row) => row.reason },
    { key: 'reference', header: 'Reference', render: (row) => row.reference },
    {
      key: 'when',
      header: 'Date',
      render: (row) => (
        <span>
          {row.date} · {row.time}
        </span>
      ),
    },
    { key: 'by', header: 'Handled By', render: (row) => row.handledBy },
  ]

  return (
    <div>
      <PageHeader
        title="Stock Out"
        subtitle="Issue, sell, or write off electrical stock from warehouse"
        actions={
          <Button onClick={() => setOpen(true)}>
            <IconPlus size={16} /> New Stock Out
          </Button>
        }
      />
      <div className="mb-4 card-surface p-3">
        <SearchInput
          placeholder="Search stock out entries..."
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
        title="Record Stock Out"
        footer={
          <>
            <Button variant="light" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save}>Save Entry</Button>
          </>
        }
      >
        <div className="space-y-3">
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Product</span>
            <select
              value={form.productId}
              onChange={(e) => setForm((f) => ({ ...f, productId: e.target.value }))}
              className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (stock {p.stock})
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Quantity</span>
            <input
              type="number"
              min={1}
              value={form.qty}
              onChange={(e) =>
                setForm((f) => ({ ...f, qty: Number(e.target.value) || 0 }))
              }
              className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
            />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Reason</span>
            <select
              value={form.reason}
              onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
              className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
            >
              {reasons.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Reference</span>
            <input
              value={form.reference}
              onChange={(e) => setForm((f) => ({ ...f, reference: e.target.value }))}
              className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
              placeholder="ORD-1001"
            />
          </label>
        </div>
      </Modal>
    </div>
  )
}
