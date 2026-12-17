import { formatCurrency } from '@/lib/format'
import type { Order, StockInReceipt } from '@/types'

type ReceiptKind = 'sale' | 'stock-in'

interface Receipt80Props {
  kind: ReceiptKind
  sale?: Order
  stockIn?: StockInReceipt
}

export function Receipt80({ kind, sale, stockIn }: Receipt80Props) {
  if (kind === 'sale' && sale) {
    return (
      <div className="receipt-80 mx-auto bg-white text-black">
        <div className="text-center">
          <p className="text-base font-bold tracking-wide">K-Yar Electronics</p>
          <p className="text-[10px]">PentaPOS</p>
          <p className="mt-1 text-[10px]">SALE RECEIPT</p>
        </div>
        <div className="my-2 border-t border-dashed border-black/40" />
        <p className="text-[11px]">Receipt: {sale.id}</p>
        <p className="text-[11px]">Date: {sale.date}</p>
        <p className="text-[11px]">Time: {sale.time}</p>
        <p className="text-[11px]">Customer: {sale.customer}</p>
        <div className="my-2 border-t border-dashed border-black/40" />
        <div className="space-y-1">
          {sale.items.map((item) => (
            <div key={item.productId} className="text-[11px]">
              <p className="font-medium">{item.name}</p>
              <div className="flex justify-between">
                <span>
                  {item.qty} x {formatCurrency(item.price)}
                </span>
                <span>{formatCurrency(item.qty * item.price)}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="my-2 border-t border-dashed border-black/40" />
        <div className="space-y-0.5 text-[11px]">
          <div className="flex justify-between font-bold">
            <span>TOTAL</span>
            <span>{formatCurrency(sale.total)}</span>
          </div>
          <div className="flex justify-between">
            <span>Paid</span>
            <span>{formatCurrency(sale.paidAmount)}</span>
          </div>
          <div className="flex justify-between">
            <span>Remaining</span>
            <span>{formatCurrency(sale.remaining)}</span>
          </div>
        </div>
        <div className="my-2 border-t border-dashed border-black/40" />
        <p className="text-center text-[10px]">Thank you for shopping</p>
        <p className="text-center text-[10px]">*** 80mm POS ***</p>
      </div>
    )
  }

  if (kind === 'stock-in' && stockIn) {
    return (
      <div className="receipt-80 mx-auto bg-white text-black">
        <div className="text-center">
          <p className="text-base font-bold tracking-wide">K-Yar Electronics</p>
          <p className="text-[10px]">PentaPOS</p>
          <p className="mt-1 text-[10px]">STOCK IN RECEIPT</p>
        </div>
        <div className="my-2 border-t border-dashed border-black/40" />
        <p className="text-[11px]">Entry: {stockIn.id}</p>
        <p className="text-[11px]">Date: {stockIn.date}</p>
        <p className="text-[11px]">Time: {stockIn.time}</p>
        <p className="text-[11px]">Supplier: {stockIn.supplier}</p>
        <div className="my-2 border-t border-dashed border-black/40" />
        <div className="space-y-1">
          {stockIn.items.map((item) => (
            <div key={`${item.productId}-${item.sku}`} className="text-[11px]">
              <p className="font-medium">{item.productName}</p>
              <p>
                {item.category} · Qty {item.qty} {item.unit}
              </p>
              <div className="flex justify-between">
                <span>Buy {formatCurrency(item.buyingPrice)}</span>
                <span>Sell {formatCurrency(item.sellingPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span>Line cost</span>
                <span>{formatCurrency(item.buyingPrice * item.qty)}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="my-2 border-t border-dashed border-black/40" />
        <div className="space-y-0.5 text-[11px]">
          <div className="flex justify-between font-bold">
            <span>TOTAL COST</span>
            <span>{formatCurrency(stockIn.totalCost)}</span>
          </div>
          <div className="flex justify-between">
            <span>Paid</span>
            <span>{formatCurrency(stockIn.paidAmount)}</span>
          </div>
          <div className="flex justify-between">
            <span>Remaining</span>
            <span>{formatCurrency(stockIn.remaining)}</span>
          </div>
        </div>
        <div className="my-2 border-t border-dashed border-black/40" />
        <p className="text-center text-[10px]">Stock received</p>
        <p className="text-center text-[10px]">*** 80mm POS ***</p>
      </div>
    )
  }

  return null
}
