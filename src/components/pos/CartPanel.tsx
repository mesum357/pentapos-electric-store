import { IconMinus, IconPlus, IconTrash } from '@tabler/icons-react'
import { formatCurrency } from '@/lib/format'
import { usePosStore } from '@/store/usePosStore'
import { Button } from '@/components/ui/Button'

interface CartPanelProps {
  onCheckout: () => void
}

export function CartPanel({ onCheckout }: CartPanelProps) {
  const cart = usePosStore((s) => s.cart)
  const updateQty = usePosStore((s) => s.updateQty)
  const removeFromCart = usePosStore((s) => s.removeFromCart)
  const clearCart = usePosStore((s) => s.clearCart)
  const holdCart = usePosStore((s) => s.holdCart)
  const restoreHeld = usePosStore((s) => s.restoreHeld)
  const heldCarts = usePosStore((s) => s.heldCarts)
  const discountPercent = usePosStore((s) => s.discountPercent)
  const setDiscountPercent = usePosStore((s) => s.setDiscountPercent)
  const taxPercent = usePosStore((s) => s.taxPercent)
  const subtotal = usePosStore((s) => s.subtotal)
  const discountAmount = usePosStore((s) => s.discountAmount)
  const taxAmount = usePosStore((s) => s.taxAmount)
  const total = usePosStore((s) => s.total)

  return (
    <div className="card-surface flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-[var(--border-color)] px-4 py-3">
        <h3 className="font-semibold text-[var(--text)]">Cart ({cart.length})</h3>
        <div className="flex gap-1">
          <Button variant="light" size="sm" onClick={holdCart} disabled={!cart.length}>
            Hold
          </Button>
          <Button
            variant="light"
            size="sm"
            onClick={restoreHeld}
            disabled={!heldCarts.length}
          >
            Resume
          </Button>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {!cart.length ? (
          <p className="py-10 text-center text-sm text-[var(--text-muted)]">
            Scan or tap products to add them
          </p>
        ) : (
          cart.map((item) => (
            <div
              key={item.product.id}
              className="flex gap-3 rounded-[5px] border border-[var(--border-color)] p-2"
            >
              <img
                src={item.product.image}
                alt=""
                className="h-14 w-14 rounded-[5px] object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-[var(--text)]">
                  {item.product.name}
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  {formatCurrency(item.product.price)}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    className="flex h-7 w-7 items-center justify-center rounded-[5px] bg-[var(--light)]"
                    onClick={() => updateQty(item.product.id, item.qty - 1)}
                  >
                    <IconMinus size={14} />
                  </button>
                  <span className="w-6 text-center text-sm font-medium">{item.qty}</span>
                  <button
                    type="button"
                    className="flex h-7 w-7 items-center justify-center rounded-[5px] bg-[var(--light)]"
                    onClick={() => updateQty(item.product.id, item.qty + 1)}
                  >
                    <IconPlus size={14} />
                  </button>
                  <button
                    type="button"
                    className="ml-auto flex h-7 w-7 items-center justify-center rounded-[5px] text-danger hover:bg-[#FDECEC]"
                    onClick={() => removeFromCart(item.product.id)}
                  >
                    <IconTrash size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="space-y-2 border-t border-[var(--border-color)] p-4">
        <label className="flex items-center justify-between gap-3 text-sm">
          <span className="text-[var(--text-muted)]">Discount %</span>
          <input
            type="number"
            min={0}
            max={100}
            value={discountPercent}
            onChange={(e) => setDiscountPercent(Number(e.target.value) || 0)}
            className="h-8 w-20 rounded-[5px] border border-[var(--border-color)] bg-transparent px-2 text-right outline-none focus:border-primary"
          />
        </label>
        <div className="flex justify-between text-sm text-[var(--text-muted)]">
          <span>Subtotal</span>
          <span>{formatCurrency(subtotal())}</span>
        </div>
        <div className="flex justify-between text-sm text-[var(--text-muted)]">
          <span>Discount</span>
          <span>-{formatCurrency(discountAmount())}</span>
        </div>
        <div className="flex justify-between text-sm text-[var(--text-muted)]">
          <span>Tax ({taxPercent}%)</span>
          <span>{formatCurrency(taxAmount())}</span>
        </div>
        <div className="flex justify-between border-t border-[var(--border-color)] pt-2 text-base font-bold text-[var(--text)]">
          <span>Total</span>
          <span className="text-primary">{formatCurrency(total())}</span>
        </div>
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Button variant="light" onClick={clearCart} disabled={!cart.length}>
            Clear
          </Button>
          <Button onClick={onCheckout} disabled={!cart.length}>
            Pay
          </Button>
        </div>
      </div>
    </div>
  )
}
