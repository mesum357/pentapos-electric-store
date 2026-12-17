import { formatCurrency } from '@/lib/format'
import { amountInWords } from '@/lib/pdf'
import { useStoreBranding } from '@/store/useStoreBranding'
import type { Order, StockInReceipt } from '@/types'

interface InvoiceDocumentProps {
  kind: 'sale' | 'stock-in'
  sale?: Order
  stockIn?: StockInReceipt
}

function BrandHeader({
  storeName,
  address,
  phone,
}: {
  storeName: string
  address: string
  phone: string
}) {
  const addressLines = address
    .split(/\n/)
    .map((s) => s.trim())
    .filter(Boolean)

  return (
    <header className="border-b-2 border-[#143c64] pb-3 text-center">
      <h1 className="text-xl font-bold tracking-wide text-[#143c64] uppercase">
        {storeName}
      </h1>
      {addressLines.length ? (
        addressLines.map((line) => (
          <p key={line} className="text-xs text-[#555]">
            {line}
          </p>
        ))
      ) : (
        <p className="text-xs text-[#555]">Electronics Store</p>
      )}
      <p className="mt-1 text-[11px] text-[#666]">
        {phone ? `Phone: ${phone}` : 'Phone: —'}
      </p>
    </header>
  )
}

export function InvoiceDocument({ kind, sale, stockIn }: InvoiceDocumentProps) {
  const storeName = useStoreBranding((s) => s.name)
  const address = useStoreBranding((s) => s.address)
  const phone = useStoreBranding((s) => s.phone)

  if (kind === 'sale' && sale) {
    const totalQty = sale.items.reduce((s, i) => s + i.qty, 0)
    return (
      <article className="invoice-sheet mx-auto bg-white text-[#1e1e1e]">
        <BrandHeader storeName={storeName} address={address} phone={phone} />

        <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
          <p>
            <span className="font-semibold">Date</span> {sale.date}
          </p>
          <p className="text-center">
            <span className="font-semibold">Time</span> {sale.time}
          </p>
          <p className="text-right">
            <span className="font-semibold">Invoice No.</span> {sale.id}
          </p>
        </div>

        <p className="mt-3 text-sm font-bold">M/s. {sale.customer}</p>
        <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-[#143c64]">
          Sale Invoice
        </p>

        <table className="mt-3 w-full border-collapse text-xs">
          <thead>
            <tr className="bg-[#f5f7fa] text-[#143c64]">
              <th className="w-12 border border-[#283c5a] px-2 py-1.5">S.No</th>
              <th className="border border-[#283c5a] px-2 py-1.5 text-left">
                Description
              </th>
              <th className="w-14 border border-[#283c5a] px-2 py-1.5">Qty</th>
              <th className="w-24 border border-[#283c5a] px-2 py-1.5">Rate</th>
              <th className="w-28 border border-[#283c5a] px-2 py-1.5">Amount</th>
            </tr>
          </thead>
          <tbody>
            {sale.items.map((item, i) => (
              <tr key={`${item.productId}-${i}`}>
                <td className="border border-[#283c5a] px-2 py-1.5 text-center">
                  {i + 1}
                </td>
                <td className="border border-[#283c5a] px-2 py-1.5">{item.name}</td>
                <td className="border border-[#283c5a] px-2 py-1.5 text-center">
                  {item.qty}
                </td>
                <td className="border border-[#283c5a] px-2 py-1.5 text-right">
                  {formatCurrency(item.price)}
                </td>
                <td className="border border-[#283c5a] px-2 py-1.5 text-right">
                  {formatCurrency(item.qty * item.price)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-bold">Amount in Words</p>
            <p className="mt-1 text-xs leading-relaxed">
              {amountInWords(sale.total)}
            </p>
            <p className="mt-4 text-[11px] italic text-[#666]">
              Note: All products are not returnable.
            </p>
          </div>
          <div className="w-full max-w-[220px] justify-self-end border border-[#283c5a] text-xs">
            <div className="flex justify-between border-b border-[#c8cdd7] px-3 py-1.5">
              <span>Total Qty</span>
              <span className="font-medium">{totalQty}</span>
            </div>
            <div className="flex justify-between border-b border-[#c8cdd7] px-3 py-1.5 font-bold">
              <span>Total</span>
              <span>{formatCurrency(sale.total)}</span>
            </div>
            <div className="flex justify-between border-b border-[#c8cdd7] px-3 py-1.5">
              <span>Advance</span>
              <span>{formatCurrency(sale.paidAmount)}</span>
            </div>
            <div className="flex justify-between px-3 py-1.5">
              <span>Balance</span>
              <span className="font-medium">{formatCurrency(sale.remaining)}</span>
            </div>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-8 text-[11px] text-[#444]">
          <div>
            <div className="mb-1 border-t border-[#283c5a] pt-2">
              Authorized Person Signature
            </div>
          </div>
          <div className="text-right">
            <div className="mb-1 border-t border-[#283c5a] pt-2">
              Receiver Signature
            </div>
          </div>
        </div>
      </article>
    )
  }

  if (kind === 'stock-in' && stockIn) {
    const totalQty = stockIn.items.reduce((s, i) => s + i.qty, 0)
    return (
      <article className="invoice-sheet mx-auto bg-white text-[#1e1e1e]">
        <BrandHeader storeName={storeName} address={address} phone={phone} />

        <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
          <p>
            <span className="font-semibold">Date</span> {stockIn.date}
          </p>
          <p className="text-center">
            <span className="font-semibold">Time</span> {stockIn.time}
          </p>
          <p className="text-right">
            <span className="font-semibold">Invoice No.</span> {stockIn.id}
          </p>
        </div>

        <p className="mt-3 text-sm font-bold">M/s. {stockIn.supplier}</p>
        <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-[#143c64]">
          Stock In Invoice
        </p>

        <table className="mt-3 w-full border-collapse text-xs">
          <thead>
            <tr className="bg-[#f5f7fa] text-[#143c64]">
              <th className="w-12 border border-[#283c5a] px-2 py-1.5">S.No</th>
              <th className="border border-[#283c5a] px-2 py-1.5 text-left">
                Description
              </th>
              <th className="w-16 border border-[#283c5a] px-2 py-1.5">Qty</th>
              <th className="w-24 border border-[#283c5a] px-2 py-1.5">Rate</th>
              <th className="w-28 border border-[#283c5a] px-2 py-1.5">Amount</th>
            </tr>
          </thead>
          <tbody>
            {stockIn.items.map((item, i) => (
              <tr key={`${item.productId}-${i}`}>
                <td className="border border-[#283c5a] px-2 py-1.5 text-center">
                  {i + 1}
                </td>
                <td className="border border-[#283c5a] px-2 py-1.5">
                  {item.productName}
                  {item.barcode ? (
                    <span className="mt-0.5 block text-[10px] text-[#666]">
                      Barcode: {item.barcode}
                    </span>
                  ) : null}
                </td>
                <td className="border border-[#283c5a] px-2 py-1.5 text-center">
                  {item.qty} {item.unit}
                </td>
                <td className="border border-[#283c5a] px-2 py-1.5 text-right">
                  {formatCurrency(item.buyingPrice)}
                </td>
                <td className="border border-[#283c5a] px-2 py-1.5 text-right">
                  {formatCurrency(item.buyingPrice * item.qty)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-bold">Amount in Words</p>
            <p className="mt-1 text-xs leading-relaxed">
              {amountInWords(stockIn.totalCost)}
            </p>
            <p className="mt-4 text-[11px] italic text-[#666]">
              Note: Goods received as listed. Claims after delivery are not
              accepted.
            </p>
          </div>
          <div className="w-full max-w-[220px] justify-self-end border border-[#283c5a] text-xs">
            <div className="flex justify-between border-b border-[#c8cdd7] px-3 py-1.5">
              <span>Total Qty</span>
              <span className="font-medium">{totalQty}</span>
            </div>
            <div className="flex justify-between border-b border-[#c8cdd7] px-3 py-1.5 font-bold">
              <span>Total</span>
              <span>{formatCurrency(stockIn.totalCost)}</span>
            </div>
            <div className="flex justify-between border-b border-[#c8cdd7] px-3 py-1.5">
              <span>Advance</span>
              <span>{formatCurrency(stockIn.paidAmount)}</span>
            </div>
            <div className="flex justify-between px-3 py-1.5">
              <span>Balance</span>
              <span className="font-medium">
                {formatCurrency(stockIn.remaining)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-8 text-[11px] text-[#444]">
          <div>
            <div className="mb-1 border-t border-[#283c5a] pt-2">
              Authorized Person Signature
            </div>
          </div>
          <div className="text-right">
            <div className="mb-1 border-t border-[#283c5a] pt-2">
              Receiver Signature
            </div>
          </div>
        </div>
      </article>
    )
  }

  return null
}
