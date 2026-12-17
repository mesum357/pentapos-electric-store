import { IconReceipt } from '@tabler/icons-react'
import { useMemo, useState } from 'react'
import type { StockInReceipt } from '@/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { ReceiptModal } from '@/components/receipts/ReceiptModal'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { SearchInput } from '@/components/ui/SearchInput'
import { formatCurrency } from '@/lib/format'
import { useStockStore } from '@/store/useStockStore'

export function StockInReportPage() {
  const receipts = useStockStore((s) => s.receipts)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<StockInReceipt | null>(null)
  const [open, setOpen] = useState(false)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return receipts
    return receipts.filter(
      (r) =>
        r.id.toLowerCase().includes(q) ||
        r.supplier.toLowerCase().includes(q) ||
        r.items.some((i) => i.productName.toLowerCase().includes(q)),
    )
  }, [receipts, query])

  const columns: Column<StockInReceipt>[] = [
    {
      key: 'id',
      header: 'Entry',
      render: (row) => <span className="font-medium text-primary">{row.id}</span>,
    },
    {
      key: 'when',
      header: 'Date & Time',
      render: (row) => (
        <span>
          {row.date} · {row.time}
        </span>
      ),
    },
    { key: 'supplier', header: 'Supplier', render: (row) => row.supplier },
    {
      key: 'products',
      header: 'Products / Qty',
      render: (row) =>
        row.items.map((i) => `${i.productName} ×${i.qty}`).join(', '),
    },
    {
      key: 'qty',
      header: 'Total Qty',
      render: (row) => row.items.reduce((s, i) => s + i.qty, 0),
    },
    {
      key: 'cost',
      header: 'Total Cost',
      render: (row) => formatCurrency(row.totalCost),
    },
    {
      key: 'paid',
      header: 'Paid',
      render: (row) => formatCurrency(row.paidAmount),
    },
    {
      key: 'receipt',
      header: 'Receipt',
      render: (row) => (
        <button
          type="button"
          className="inline-flex h-8 items-center gap-1 rounded-[5px] bg-[var(--light)] px-2 text-xs font-medium text-primary"
          onClick={() => {
            setSelected(row)
            setOpen(true)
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
        title="Stock In Report"
        subtitle="Stock-in history with date, time, quantities, and printable receipts"
      />
      <div className="mb-4 card-surface p-3">
        <SearchInput
          placeholder="Search by entry, supplier, or product..."
          showShortcut={false}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="max-w-md"
        />
      </div>
      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(r) => r.id}
        emptyTitle="No stock-in entries found"
      />
      <ReceiptModal
        open={open}
        onClose={() => setOpen(false)}
        kind="stock-in"
        stockIn={selected}
        title="Stock In Invoice"
      />
    </div>
  )
}
