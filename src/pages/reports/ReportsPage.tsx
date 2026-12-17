import { IconDownload } from '@tabler/icons-react'
import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { expenses, expenseIsoById } from '@/data/expenses'
import { useProductStore } from '@/store/useProductStore'
import { customers } from '@/data/customers'
import { formatCurrency } from '@/lib/format'
import { amountInWords, downloadReportPdf, downloadTablePdf } from '@/lib/pdf'
import {
  currentMonth,
  currentYear,
  matchesPeriod,
  periodLabel,
  todayIso,
  type PeriodMode,
} from '@/lib/period'
import { usePosStore } from '@/store/usePosStore'
import { useStockStore } from '@/store/useStockStore'
import type { Order } from '@/types'

export function ReportsPage() {
  const orders = usePosStore((s) => s.orders)
  const receipts = useStockStore((s) => s.receipts)
  const products = useProductStore((s) => s.products)
  const activeOrders = orders.filter((o) => o.status !== 'cancelled')

  const [dailyDate, setDailyDate] = useState(todayIso())
  const [monthlyMonth, setMonthlyMonth] = useState(currentMonth())
  const [expenseDailyDate, setExpenseDailyDate] = useState(todayIso())
  const [expenseMonth, setExpenseMonth] = useState(currentMonth())
  const [productId, setProductId] = useState('')
  const [productPeriod, setProductPeriod] = useState<'daily' | 'monthly'>('daily')
  const [productDate, setProductDate] = useState(todayIso())
  const [productMonth, setProductMonth] = useState(currentMonth())
  const [ledgerMode, setLedgerMode] = useState<'day' | 'month' | 'year'>('month')
  const [ledgerDay, setLedgerDay] = useState(todayIso())
  const [ledgerMonth, setLedgerMonth] = useState(currentMonth())
  const [ledgerYear, setLedgerYear] = useState(currentYear())

  const [creditMode, setCreditMode] = useState<PeriodMode>('all')
  const [creditDay, setCreditDay] = useState(todayIso())
  const [creditMonth, setCreditMonth] = useState(currentMonth())
  const [creditYear, setCreditYear] = useState(currentYear())
  const [creditCustomer, setCreditCustomer] = useState<'all' | string>('all')

  const dailySales = useMemo(
    () => activeOrders.filter((o) => o.isoDate === dailyDate),
    [activeOrders, dailyDate],
  )

  const monthlySales = useMemo(
    () => activeOrders.filter((o) => o.isoDate.startsWith(monthlyMonth)),
    [activeOrders, monthlyMonth],
  )

  const dailyExpenses = useMemo(() => {
    return expenses.filter((e) => expenseIsoById[e.id] === expenseDailyDate)
  }, [expenseDailyDate])

  const monthlyExpenses = useMemo(() => {
    return expenses.filter((e) =>
      (expenseIsoById[e.id] ?? '').startsWith(expenseMonth),
    )
  }, [expenseMonth])

  const selectedProduct = products.find((p) => p.id === productId)

  const productInPeriod = (iso: string) =>
    productPeriod === 'daily'
      ? iso === productDate
      : iso.startsWith(productMonth)

  const productStockIns = useMemo(() => {
    const rows: {
      id: string
      date: string
      time: string
      supplier: string
      qty: number
    }[] = []
    for (const r of receipts) {
      if (!productInPeriod(r.isoDate)) continue
      for (const item of r.items) {
        if (item.productId !== productId) continue
        rows.push({
          id: r.id,
          date: r.date,
          time: r.time,
          supplier: r.supplier,
          qty: item.qty,
        })
      }
    }
    return rows
  }, [receipts, productId, productPeriod, productDate, productMonth])

  const productStockOuts = useMemo(() => {
    const rows: {
      id: string
      date: string
      time: string
      customer: string
      qty: number
    }[] = []
    for (const o of activeOrders) {
      if (!productInPeriod(o.isoDate)) continue
      for (const item of o.items) {
        if (item.productId !== productId) continue
        rows.push({
          id: o.id,
          date: o.date,
          time: o.time,
          customer: o.customer,
          qty: item.qty,
        })
      }
    }
    return rows
  }, [activeOrders, productId, productPeriod, productDate, productMonth])

  const totalStockedIn = productStockIns.reduce((s, r) => s + r.qty, 0)
  const totalSold = productStockOuts.reduce((s, r) => s + r.qty, 0)
  const remainingItems = selectedProduct?.stock ?? 0

  const ledgerOrders = useMemo(() => {
    return activeOrders.filter((o) => {
      if (ledgerMode === 'day') return o.isoDate === ledgerDay
      if (ledgerMode === 'month') return o.isoDate.startsWith(ledgerMonth)
      return o.isoDate.startsWith(ledgerYear)
    })
  }, [activeOrders, ledgerMode, ledgerDay, ledgerMonth, ledgerYear])

  const ledgerRows = useMemo(() => {
    const map = new Map<
      string,
      { customer: string; debit: number; credit: number; paid: number; remaining: number }
    >()
    for (const o of ledgerOrders) {
      const cur = map.get(o.customer) ?? {
        customer: o.customer,
        debit: 0,
        credit: 0,
        paid: 0,
        remaining: 0,
      }
      cur.debit += o.total
      cur.credit += o.paidAmount
      cur.paid += o.paidAmount
      cur.remaining += o.remaining
      map.set(o.customer, cur)
    }
    // merge customer balance from master list as opening hint
    return [...map.values()].map((row) => {
      const master = customers.find((c) => c.name === row.customer)
      return {
        ...row,
        balance: master?.balance ?? row.remaining,
      }
    })
  }, [ledgerOrders])

  const saleColumns: Column<Order>[] = [
    { key: 'id', header: 'ID', render: (r) => r.id },
    { key: 'customer', header: 'Customer', render: (r) => r.customer },
    {
      key: 'when',
      header: 'When',
      render: (r) => `${r.date} ${r.time}`,
    },
    { key: 'total', header: 'Total', render: (r) => formatCurrency(r.total) },
    { key: 'paid', header: 'Paid', render: (r) => formatCurrency(r.paidAmount) },
  ]

  const creditOrders = useMemo(
    () =>
      activeOrders.filter((o) =>
        matchesPeriod(o.isoDate, creditMode, creditDay, creditMonth, creditYear),
      ),
    [activeOrders, creditMode, creditDay, creditMonth, creditYear],
  )

  const customerCreditRows = useMemo(() => {
    const map = new Map<
      string,
      { customer: string; sales: number; paid: number; remaining: number }
    >()
    for (const o of creditOrders) {
      if (o.remaining <= 0) continue
      const cur = map.get(o.customer) ?? {
        customer: o.customer,
        sales: 0,
        paid: 0,
        remaining: 0,
      }
      cur.sales += o.total
      cur.paid += o.paidAmount
      cur.remaining += o.remaining
      map.set(o.customer, cur)
    }
    // Also include master-list balances if they have debit and no period sales
    if (creditMode === 'all') {
      for (const c of customers) {
        if (c.balance <= 0) continue
        if (map.has(c.name)) continue
        map.set(c.name, {
          customer: c.name,
          sales: c.spent,
          paid: Math.max(0, c.spent - c.balance),
          remaining: c.balance,
        })
      }
    }
    let rows = [...map.values()].filter((r) => r.remaining > 0)
    if (creditCustomer !== 'all') {
      rows = rows.filter((r) => r.customer === creditCustomer)
    }
    return rows.sort((a, b) => b.remaining - a.remaining)
  }, [creditOrders, creditMode, creditCustomer])

  const debitCustomerOptions = useMemo(() => {
    const names = new Set<string>()
    for (const o of activeOrders) {
      if (o.remaining > 0) names.add(o.customer)
    }
    for (const c of customers) {
      if (c.balance > 0) names.add(c.name)
    }
    return [...names].sort()
  }, [activeOrders])

  const downloadDailySales = () => {
    const total = dailySales.reduce((s, o) => s + o.total, 0)
    const paid = dailySales.reduce((s, o) => s + o.paidAmount, 0)
    const rem = dailySales.reduce((s, o) => s + o.remaining, 0)
    downloadTablePdf({
      title: 'Daily Sales Report',
      subtitle: dailyDate,
      filename: `daily-sales-${dailyDate}.pdf`,
      columns: ['Sale ID', 'Customer', 'Date', 'Time', 'Total', 'Paid', 'Remaining'],
      rows: dailySales.map((o) => [
        o.id,
        o.customer,
        o.date,
        o.time,
        o.total.toFixed(2),
        o.paidAmount.toFixed(2),
        o.remaining.toFixed(2),
      ]),
      amountWords: amountInWords(total),
      totals: [
        { label: 'Total', value: formatCurrency(total), emphasize: true },
        { label: 'Advance / Paid', value: formatCurrency(paid) },
        { label: 'Balance', value: formatCurrency(rem) },
      ],
      footerNote: 'All sales are subject to store policy.',
    })
  }

  const downloadMonthlySales = () => {
    const total = monthlySales.reduce((s, o) => s + o.total, 0)
    const paid = monthlySales.reduce((s, o) => s + o.paidAmount, 0)
    const rem = monthlySales.reduce((s, o) => s + o.remaining, 0)
    downloadTablePdf({
      title: 'Monthly Sales Report',
      subtitle: monthlyMonth,
      filename: `monthly-sales-${monthlyMonth}.pdf`,
      columns: ['Sale ID', 'Customer', 'Date', 'Total', 'Paid', 'Remaining'],
      rows: monthlySales.map((o) => [
        o.id,
        o.customer,
        o.date,
        o.total.toFixed(2),
        o.paidAmount.toFixed(2),
        o.remaining.toFixed(2),
      ]),
      amountWords: amountInWords(total),
      totals: [
        { label: 'Total', value: formatCurrency(total), emphasize: true },
        { label: 'Advance / Paid', value: formatCurrency(paid) },
        { label: 'Balance', value: formatCurrency(rem) },
      ],
    })
  }

  const downloadDailyExpenses = () => {
    const total = dailyExpenses.reduce((s, e) => s + e.amount, 0)
    downloadTablePdf({
      title: 'Daily Expense Report',
      subtitle: expenseDailyDate,
      filename: `daily-expenses-${expenseDailyDate}.pdf`,
      columns: ['ID', 'Title', 'Category', 'Vendor', 'Amount', 'Status'],
      rows: dailyExpenses.map((e) => [
        e.id,
        e.title,
        e.category,
        e.vendor,
        e.amount.toFixed(2),
        e.status,
      ]),
      amountWords: amountInWords(total),
      totals: [{ label: 'Total', value: formatCurrency(total), emphasize: true }],
    })
  }

  const downloadMonthlyExpenses = () => {
    const total = monthlyExpenses.reduce((s, e) => s + e.amount, 0)
    downloadTablePdf({
      title: 'Monthly Expense Report',
      subtitle: expenseMonth,
      filename: `monthly-expenses-${expenseMonth}.pdf`,
      columns: ['ID', 'Title', 'Category', 'Vendor', 'Amount', 'Status'],
      rows: monthlyExpenses.map((e) => [
        e.id,
        e.title,
        e.category,
        e.vendor,
        e.amount.toFixed(2),
        e.status,
      ]),
      amountWords: amountInWords(total),
      totals: [{ label: 'Total', value: formatCurrency(total), emphasize: true }],
    })
  }

  const ledgerTotalAmount = ledgerRows.reduce((s, r) => s + r.debit, 0)
  const ledgerTotalPaid = ledgerRows.reduce((s, r) => s + r.paid, 0)
  const ledgerTotalRemaining = ledgerRows.reduce((s, r) => s + r.remaining, 0)

  const creditTotalAmount = customerCreditRows.reduce((s, r) => s + r.sales, 0)
  const creditTotalPaid = customerCreditRows.reduce((s, r) => s + r.paid, 0)
  const creditTotalRemaining = customerCreditRows.reduce(
    (s, r) => s + r.remaining,
    0,
  )

  const downloadProductReport = () => {
    const name = selectedProduct?.name ?? 'Product'
    const period =
      productPeriod === 'daily' ? productDate : productMonth

    downloadReportPdf({
      title: `Product Report — ${name}`,
      filename: `product-report-${productId}-${period}.pdf`,
      documentNo: `PR-${productId.toUpperCase()}`,
      periodLabel: period,
      partyName: name,
      partyLabel: 'Product',
      columns: ['S.No', 'Summary', 'Qty'],
      rows: [
        [1, 'Total stocked in', totalStockedIn],
        [2, 'Total sold', totalSold],
        [3, 'Remaining items (on hand)', remainingItems],
        [4, 'SKU', selectedProduct?.sku ?? ''],
      ],
      sections: [
        {
          heading: 'Stock In details',
          columns: ['S.No', 'Date', 'Time', 'Supplier', 'Qty', 'Receipt'],
          rows: productStockIns.map((r, i) => [
            i + 1,
            r.date,
            r.time,
            r.supplier,
            r.qty,
            r.id,
          ]),
        },
        {
          heading: 'Stock Out details',
          columns: ['S.No', 'Date', 'Time', 'Customer', 'Qty', 'Sale ID'],
          rows: productStockOuts.map((r, i) => [
            i + 1,
            r.date,
            r.time,
            r.customer,
            r.qty,
            r.id,
          ]),
        },
      ],
      totals: [
        { label: 'Stocked In', value: String(totalStockedIn) },
        { label: 'Total Sold', value: String(totalSold) },
        {
          label: 'Remaining',
          value: String(remainingItems),
          emphasize: true,
        },
      ],
      note: 'Remaining items reflect current on-hand stock for this product.',
    })
  }

  const downloadLedger = () => {
    const label =
      ledgerMode === 'day'
        ? ledgerDay
        : ledgerMode === 'month'
          ? ledgerMonth
          : ledgerYear
    downloadTablePdf({
      title: 'Customer Ledger Report',
      subtitle: `${ledgerMode}: ${label}`,
      filename: `ledger-${ledgerMode}-${label}.pdf`,
      columns: [
        'Customer',
        'Debit (Sales)',
        'Credit (Paid)',
        'Total Paid',
        'Remaining',
      ],
      rows: ledgerRows.map((r) => [
        r.customer,
        r.debit.toFixed(2),
        r.credit.toFixed(2),
        r.paid.toFixed(2),
        r.remaining.toFixed(2),
      ]),
      amountWords: amountInWords(ledgerTotalAmount),
      totals: [
        {
          label: 'Total Amount',
          value: formatCurrency(ledgerTotalAmount),
          emphasize: true,
        },
        { label: 'Total Paid', value: formatCurrency(ledgerTotalPaid) },
        {
          label: 'Total Remaining',
          value: formatCurrency(ledgerTotalRemaining),
        },
      ],
    })
  }

  const downloadCustomerCredit = () => {
    const label = periodLabel(creditMode, creditDay, creditMonth, creditYear)
    const party =
      creditCustomer === 'all' ? 'All debit customers' : creditCustomer
    downloadTablePdf({
      title: 'Customer Credit Report',
      subtitle: label,
      filename: `customer-credit-${label.replace(/\s+/g, '-')}.pdf`,
      partyName: party,
      columns: ['Customer', 'Total Amount', 'Total Paid', 'Remaining Balance'],
      rows: customerCreditRows.map((r) => [
        r.customer,
        r.sales.toFixed(2),
        r.paid.toFixed(2),
        r.remaining.toFixed(2),
      ]),
      amountWords: amountInWords(creditTotalAmount),
      totals: [
        {
          label: 'Total Amount',
          value: formatCurrency(creditTotalAmount),
          emphasize: true,
        },
        { label: 'Total Paid', value: formatCurrency(creditTotalPaid) },
        {
          label: 'Total Remaining',
          value: formatCurrency(creditTotalRemaining),
        },
      ],
      footerNote: 'Outstanding balances are payable as per store credit terms.',
    })
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Reports"
        subtitle="Daily and monthly sales, expenses, product, and customer ledger PDFs"
      />

      {/* Daily Sales */}
      <section className="card-surface">
        <div className="flex flex-col gap-3 border-b border-[var(--border-color)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="font-semibold text-[var(--text)]">Daily Sales Report</h3>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={dailyDate}
              onChange={(e) => setDailyDate(e.target.value)}
              className="h-9 rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 text-sm outline-none focus:border-primary"
            />
            <Button size="sm" onClick={downloadDailySales}>
              <IconDownload size={16} /> Download PDF
            </Button>
          </div>
        </div>
        <div className="p-4">
          <p className="mb-3 text-sm text-[var(--text-muted)]">
            {dailySales.length} sales ·{' '}
            {formatCurrency(dailySales.reduce((s, o) => s + o.total, 0))}
          </p>
          <DataTable columns={saleColumns} data={dailySales} rowKey={(r) => r.id} />
        </div>
      </section>

      {/* Monthly Sales */}
      <section className="card-surface">
        <div className="flex flex-col gap-3 border-b border-[var(--border-color)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="font-semibold text-[var(--text)]">Monthly Sales Report</h3>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="month"
              value={monthlyMonth}
              onChange={(e) => setMonthlyMonth(e.target.value)}
              className="h-9 rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 text-sm outline-none focus:border-primary"
            />
            <Button size="sm" onClick={downloadMonthlySales}>
              <IconDownload size={16} /> Download PDF
            </Button>
          </div>
        </div>
        <div className="p-4">
          <p className="mb-3 text-sm text-[var(--text-muted)]">
            {monthlySales.length} sales ·{' '}
            {formatCurrency(monthlySales.reduce((s, o) => s + o.total, 0))}
          </p>
          <DataTable columns={saleColumns} data={monthlySales} rowKey={(r) => r.id} />
        </div>
      </section>

      {/* Expense reports */}
      <section className="card-surface">
        <div className="border-b border-[var(--border-color)] px-4 py-3">
          <h3 className="font-semibold text-[var(--text)]">Expense Reports</h3>
        </div>
        <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-2">
          <div className="rounded-[5px] border border-[var(--border-color)] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-medium">Daily Expense Report</h4>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={expenseDailyDate}
                  onChange={(e) => setExpenseDailyDate(e.target.value)}
                  className="h-9 rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 text-sm"
                />
                <Button size="sm" onClick={downloadDailyExpenses}>
                  <IconDownload size={16} /> PDF
                </Button>
              </div>
            </div>
            <p className="text-sm text-[var(--text-muted)]">
              {dailyExpenses.length} entries ·{' '}
              {formatCurrency(dailyExpenses.reduce((s, e) => s + e.amount, 0))}
            </p>
          </div>
          <div className="rounded-[5px] border border-[var(--border-color)] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-medium">Monthly Expense Report</h4>
              <div className="flex gap-2">
                <input
                  type="month"
                  value={expenseMonth}
                  onChange={(e) => setExpenseMonth(e.target.value)}
                  className="h-9 rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 text-sm"
                />
                <Button size="sm" onClick={downloadMonthlyExpenses}>
                  <IconDownload size={16} /> PDF
                </Button>
              </div>
            </div>
            <p className="text-sm text-[var(--text-muted)]">
              {monthlyExpenses.length} entries ·{' '}
              {formatCurrency(monthlyExpenses.reduce((s, e) => s + e.amount, 0))}
            </p>
          </div>
        </div>
      </section>

      {/* Product report */}
      <section className="card-surface">
        <div className="flex flex-col gap-3 border-b border-[var(--border-color)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="font-semibold text-[var(--text)]">Product Report</h3>
          <Button size="sm" onClick={downloadProductReport}>
            <IconDownload size={16} /> Download PDF
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-4">
          <label className="block space-y-1 text-sm md:col-span-2">
            <span className="font-medium">Product</span>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Period</span>
            <select
              value={productPeriod}
              onChange={(e) =>
                setProductPeriod(e.target.value as 'daily' | 'monthly')
              }
              className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
            >
              <option value="daily">Daily</option>
              <option value="monthly">Monthly</option>
            </select>
          </label>
          {productPeriod === 'daily' ? (
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Date</span>
              <input
                type="date"
                value={productDate}
                onChange={(e) => setProductDate(e.target.value)}
                className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
              />
            </label>
          ) : (
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Month</span>
              <input
                type="month"
                value={productMonth}
                onChange={(e) => setProductMonth(e.target.value)}
                className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
              />
            </label>
          )}
        </div>
        <div className="grid grid-cols-1 gap-3 px-4 pb-4 sm:grid-cols-3">
          <div className="rounded-[5px] border border-[var(--border-color)] p-3">
            <p className="text-xs text-[var(--text-muted)]">Total stocked in</p>
            <p className="text-xl font-bold text-success">{totalStockedIn}</p>
          </div>
          <div className="rounded-[5px] border border-[var(--border-color)] p-3">
            <p className="text-xs text-[var(--text-muted)]">Total sold</p>
            <p className="text-xl font-bold text-primary">{totalSold}</p>
          </div>
          <div className="rounded-[5px] border border-[var(--border-color)] p-3">
            <p className="text-xs text-[var(--text-muted)]">Remaining items</p>
            <p className="text-xl font-bold">{remainingItems}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 px-4 pb-4 lg:grid-cols-2">
          <div className="overflow-x-auto rounded-[5px] border border-[var(--border-color)]">
            <div className="border-b border-[var(--border-color)] px-3 py-2 text-sm font-semibold">
              Stock In details
            </div>
            <table className="w-full min-w-[420px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-color)] text-xs uppercase text-[var(--text-muted)]">
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2">Time</th>
                  <th className="px-3 py-2">Supplier</th>
                  <th className="px-3 py-2">Qty</th>
                </tr>
              </thead>
              <tbody>
                {productStockIns.length ? (
                  productStockIns.map((r) => (
                    <tr
                      key={`${r.id}-${r.qty}-${r.time}`}
                      className="border-b border-[var(--border-color)] last:border-0"
                    >
                      <td className="px-3 py-2">{r.date}</td>
                      <td className="px-3 py-2">{r.time}</td>
                      <td className="px-3 py-2 font-medium">{r.supplier}</td>
                      <td className="px-3 py-2 text-success">{r.qty}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-3 py-6 text-center text-[var(--text-muted)]"
                    >
                      No stock-in records for this period
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="overflow-x-auto rounded-[5px] border border-[var(--border-color)]">
            <div className="border-b border-[var(--border-color)] px-3 py-2 text-sm font-semibold">
              Stock Out details
            </div>
            <table className="w-full min-w-[420px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-color)] text-xs uppercase text-[var(--text-muted)]">
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2">Time</th>
                  <th className="px-3 py-2">Customer</th>
                  <th className="px-3 py-2">Qty</th>
                </tr>
              </thead>
              <tbody>
                {productStockOuts.length ? (
                  productStockOuts.map((r) => (
                    <tr
                      key={`${r.id}-${r.qty}-${r.time}`}
                      className="border-b border-[var(--border-color)] last:border-0"
                    >
                      <td className="px-3 py-2">{r.date}</td>
                      <td className="px-3 py-2">{r.time}</td>
                      <td className="px-3 py-2 font-medium">{r.customer}</td>
                      <td className="px-3 py-2 text-warning">{r.qty}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-3 py-6 text-center text-[var(--text-muted)]"
                    >
                      No stock-out records for this period
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Ledger */}
      <section className="card-surface">
        <div className="flex flex-col gap-3 border-b border-[var(--border-color)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="font-semibold text-[var(--text)]">Ledger Report</h3>
          <Button size="sm" onClick={downloadLedger}>
            <IconDownload size={16} /> Download PDF
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-4">
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Period type</span>
            <select
              value={ledgerMode}
              onChange={(e) =>
                setLedgerMode(e.target.value as 'day' | 'month' | 'year')
              }
              className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
            >
              <option value="day">Day</option>
              <option value="month">Month</option>
              <option value="year">Year</option>
            </select>
          </label>
          {ledgerMode === 'day' ? (
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Day</span>
              <input
                type="date"
                value={ledgerDay}
                onChange={(e) => setLedgerDay(e.target.value)}
                className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
              />
            </label>
          ) : null}
          {ledgerMode === 'month' ? (
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Month</span>
              <input
                type="month"
                value={ledgerMonth}
                onChange={(e) => setLedgerMonth(e.target.value)}
                className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
              />
            </label>
          ) : null}
          {ledgerMode === 'year' ? (
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Year</span>
              <select
                value={ledgerYear}
                onChange={(e) => setLedgerYear(e.target.value)}
                className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
              >
                {['2024', '2025', '2026'].map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </label>
          ) : null}
        </div>
        <div className="grid grid-cols-1 gap-3 px-4 pb-3 sm:grid-cols-3">
          <div className="rounded-[5px] border border-[var(--border-color)] p-3">
            <p className="text-xs text-[var(--text-muted)]">Total Amount</p>
            <p className="text-lg font-bold text-primary">
              {formatCurrency(ledgerTotalAmount)}
            </p>
          </div>
          <div className="rounded-[5px] border border-[var(--border-color)] p-3">
            <p className="text-xs text-[var(--text-muted)]">Total Paid</p>
            <p className="text-lg font-bold text-success">
              {formatCurrency(ledgerTotalPaid)}
            </p>
          </div>
          <div className="rounded-[5px] border border-[var(--border-color)] p-3">
            <p className="text-xs text-[var(--text-muted)]">Total Remaining</p>
            <p className="text-lg font-bold text-warning">
              {formatCurrency(ledgerTotalRemaining)}
            </p>
          </div>
        </div>
        <div className="overflow-x-auto px-4 pb-4">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-color)] text-xs text-[var(--text-muted)] uppercase">
                <th className="px-3 py-2">Customer</th>
                <th className="px-3 py-2">Debit (Sales)</th>
                <th className="px-3 py-2">Credit (Paid)</th>
                <th className="px-3 py-2">Total Paid</th>
                <th className="px-3 py-2">Remaining</th>
              </tr>
            </thead>
            <tbody>
              {ledgerRows.length ? (
                ledgerRows.map((r) => (
                  <tr
                    key={r.customer}
                    className="border-b border-[var(--border-color)] last:border-0"
                  >
                    <td className="px-3 py-2 font-medium">{r.customer}</td>
                    <td className="px-3 py-2">{formatCurrency(r.debit)}</td>
                    <td className="px-3 py-2 text-success">
                      {formatCurrency(r.credit)}
                    </td>
                    <td className="px-3 py-2">{formatCurrency(r.paid)}</td>
                    <td className="px-3 py-2 text-warning">
                      {formatCurrency(r.remaining)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="px-3 py-8 text-center text-[var(--text-muted)]"
                  >
                    No ledger entries for this period
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Customer Credit */}
      <section className="card-surface">
        <div className="flex flex-col gap-3 border-b border-[var(--border-color)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="font-semibold text-[var(--text)]">Customer Credit</h3>
          <Button size="sm" onClick={downloadCustomerCredit}>
            <IconDownload size={16} /> Download PDF
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-4">
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Customer</span>
            <select
              value={creditCustomer}
              onChange={(e) => setCreditCustomer(e.target.value)}
              className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
            >
              <option value="all">All debit customers</option>
              {debitCustomerOptions.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1 text-sm">
            <span className="font-medium">Period</span>
            <select
              value={creditMode}
              onChange={(e) => setCreditMode(e.target.value as PeriodMode)}
              className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
            >
              <option value="day">Date</option>
              <option value="month">Month</option>
              <option value="year">Year</option>
              <option value="all">All time</option>
            </select>
          </label>
          {creditMode === 'day' ? (
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Date</span>
              <input
                type="date"
                value={creditDay}
                onChange={(e) => setCreditDay(e.target.value)}
                className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
              />
            </label>
          ) : null}
          {creditMode === 'month' ? (
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Month</span>
              <input
                type="month"
                value={creditMonth}
                onChange={(e) => setCreditMonth(e.target.value)}
                className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
              />
            </label>
          ) : null}
          {creditMode === 'year' ? (
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Year</span>
              <select
                value={creditYear}
                onChange={(e) => setCreditYear(e.target.value)}
                className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
              >
                {['2024', '2025', '2026'].map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </label>
          ) : null}
        </div>
        <div className="grid grid-cols-1 gap-3 px-4 pb-3 sm:grid-cols-3">
          <div className="rounded-[5px] border border-[var(--border-color)] p-3">
            <p className="text-xs text-[var(--text-muted)]">Total Amount</p>
            <p className="text-lg font-bold text-primary">
              {formatCurrency(creditTotalAmount)}
            </p>
          </div>
          <div className="rounded-[5px] border border-[var(--border-color)] p-3">
            <p className="text-xs text-[var(--text-muted)]">Total Paid</p>
            <p className="text-lg font-bold text-success">
              {formatCurrency(creditTotalPaid)}
            </p>
          </div>
          <div className="rounded-[5px] border border-[var(--border-color)] p-3">
            <p className="text-xs text-[var(--text-muted)]">Total Remaining</p>
            <p className="text-lg font-bold text-warning">
              {formatCurrency(creditTotalRemaining)}
            </p>
          </div>
        </div>
        <div className="overflow-x-auto px-4 pb-4">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-color)] text-xs uppercase text-[var(--text-muted)]">
                <th className="px-3 py-2">Customer</th>
                <th className="px-3 py-2">Total Amount</th>
                <th className="px-3 py-2">Total Paid</th>
                <th className="px-3 py-2">Remaining Balance</th>
              </tr>
            </thead>
            <tbody>
              {customerCreditRows.length ? (
                customerCreditRows.map((r) => (
                  <tr
                    key={r.customer}
                    className="border-b border-[var(--border-color)] last:border-0"
                  >
                    <td className="px-3 py-2 font-medium">{r.customer}</td>
                    <td className="px-3 py-2">{formatCurrency(r.sales)}</td>
                    <td className="px-3 py-2 text-success">
                      {formatCurrency(r.paid)}
                    </td>
                    <td className="px-3 py-2 text-warning">
                      {formatCurrency(r.remaining)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    className="px-3 py-8 text-center text-[var(--text-muted)]"
                  >
                    No customers with outstanding credit for this filter
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
