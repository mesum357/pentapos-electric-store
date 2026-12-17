import { useState } from 'react'
import type { Order } from '@/types'
import { customers } from '@/data/customers'
import { formatCurrency } from '@/lib/format'
import { usePosStore } from '@/store/usePosStore'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'

interface PaymentModalProps {
  open: boolean
  onClose: () => void
  onComplete: (order: Order) => void
}

export function PaymentModal({ open, onClose, onComplete }: PaymentModalProps) {
  const total = usePosStore((s) => s.total)
  const completeSale = usePosStore((s) => s.completeSale)
  const [payment, setPayment] = useState<Order['payment']>('cash')
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? '')

  const handlePay = () => {
    const customer = customers.find((c) => c.id === customerId)
    const amountDue = total()
    const order = completeSale({
      customer: customer?.name ?? 'Walk-in Customer',
      payment,
      customerAvatar: customer?.avatar,
      paidAmount: amountDue,
    })
    if (order) {
      onComplete(order)
      onClose()
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Complete Payment"
      footer={
        <>
          <Button variant="light" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handlePay}>Confirm {formatCurrency(total())}</Button>
        </>
      }
    >
      <div className="space-y-4">
        <label className="block space-y-1.5 text-sm">
          <span className="font-medium text-[var(--text)]">Customer</span>
          <select
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
          >
            <option value="">Walk-in Customer</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <div>
          <p className="mb-2 text-sm font-medium text-[var(--text)]">Payment Method</p>
          <div className="grid grid-cols-3 gap-2">
            {(['cash', 'card', 'split'] as const).map((method) => (
              <button
                key={method}
                type="button"
                onClick={() => setPayment(method)}
                className={`rounded-[5px] border px-3 py-2 text-sm capitalize ${
                  payment === method
                    ? 'border-primary bg-[rgba(var(--primary-rgb),0.1)] text-primary'
                    : 'border-[var(--border-color)] text-[var(--text)]'
                }`}
              >
                {method}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[5px] bg-[var(--light)] px-4 py-3 text-center">
          <p className="text-sm text-[var(--text-muted)]">Amount Due</p>
          <p className="text-2xl font-bold text-primary">{formatCurrency(total())}</p>
        </div>
      </div>
    </Modal>
  )
}
