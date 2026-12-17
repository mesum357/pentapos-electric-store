import { IconDownload, IconPrinter, IconX } from '@tabler/icons-react'
import { InvoiceDocument } from '@/components/receipts/InvoiceDocument'
import { Button } from '@/components/ui/Button'
import {
  downloadSaleInvoicePdf,
  downloadStockInInvoicePdf,
} from '@/lib/pdf'
import { useStoreBranding } from '@/store/useStoreBranding'
import type { Order, StockInReceipt } from '@/types'

interface ReceiptModalProps {
  open: boolean
  onClose: () => void
  kind: 'sale' | 'stock-in'
  sale?: Order | null
  stockIn?: StockInReceipt | null
  title?: string
}

export function ReceiptModal({
  open,
  onClose,
  kind,
  sale,
  stockIn,
  title = 'Invoice',
}: ReceiptModalProps) {
  const name = useStoreBranding((s) => s.name)
  const address = useStoreBranding((s) => s.address)
  const phone = useStoreBranding((s) => s.phone)

  if (!open) return null

  const company = { name, address, phone }

  const handlePrint = () => {
    window.print()
  }

  const handleDownload = () => {
    if (kind === 'sale' && sale) {
      downloadSaleInvoicePdf(sale, company)
      return
    }
    if (kind === 'stock-in' && stockIn) {
      downloadStockInInvoicePdf(stockIn, company)
    }
  }

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4 print:bg-white print:p-0">
      <div className="relative max-h-[95dvh] w-full max-w-3xl overflow-y-auto rounded-[5px] border border-[var(--border-color)] bg-[var(--card-bg)] shadow-xl print:max-h-none print:max-w-none print:overflow-visible print:border-0 print:shadow-none">
        <div className="flex items-center justify-between border-b border-[var(--border-color)] px-4 py-3 print:hidden">
          <h3 className="font-semibold text-[var(--text)]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-[5px] hover:bg-[var(--light)]"
            aria-label="Close"
          >
            <IconX size={18} />
          </button>
        </div>
        <div className="p-4 print:p-0">
          <div className="receipt-print-root">
            {kind === 'sale' && sale ? (
              <InvoiceDocument kind="sale" sale={sale} />
            ) : null}
            {kind === 'stock-in' && stockIn ? (
              <InvoiceDocument kind="stock-in" stockIn={stockIn} />
            ) : null}
          </div>
        </div>
        <div className="flex flex-wrap justify-end gap-2 border-t border-[var(--border-color)] px-4 py-3 print:hidden">
          <Button variant="light" onClick={onClose}>
            Close
          </Button>
          <Button variant="outline" onClick={handleDownload}>
            <IconDownload size={16} /> Download PDF
          </Button>
          <Button onClick={handlePrint}>
            <IconPrinter size={16} /> Print Invoice
          </Button>
        </div>
      </div>
    </div>
  )
}
