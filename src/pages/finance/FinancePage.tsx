import { IconDownload } from '@tabler/icons-react'
import { useMemo, useState } from 'react'
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { expenses, expenseIsoById } from '@/data/expenses'
import { useProductStore } from '@/store/useProductStore'
import { formatCurrency } from '@/lib/format'
import { amountInWords, downloadReportPdf } from '@/lib/pdf'
import {
  currentMonth,
  currentYear,
  matchesPeriod,
  periodLabel,
  todayIso,
  type PeriodMode,
} from '@/lib/period'
import { usePosStore } from '@/store/usePosStore'
import type { Order, Product } from '@/types'

/** Cost of goods for an order using catalog buying prices. */
function orderCogs(order: Order, products: Product[]) {
  const costByProductId = new Map(products.map((p) => [p.id, p.cost]))
  return order.items.reduce((sum, item) => {
    const unitCost = costByProductId.get(item.productId) ?? item.price * 0.65
    return sum + unitCost * item.qty
  }, 0)
}

function PeriodControls({
  mode,
  setMode,
  day,
  setDay,
  month,
  setMonth,
  year,
  setYear,
}: {
  mode: PeriodMode
  setMode: (m: PeriodMode) => void
  day: string
  setDay: (v: string) => void
  month: string
  setMonth: (v: string) => void
  year: string
  setYear: (v: string) => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        value={mode}
        onChange={(e) => setMode(e.target.value as PeriodMode)}
        className="h-9 rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 text-sm outline-none focus:border-primary"
      >
        <option value="day">Date</option>
        <option value="month">Month</option>
        <option value="year">Year</option>
        <option value="all">All time</option>
      </select>
      {mode === 'day' ? (
        <input
          type="date"
          value={day}
          onChange={(e) => setDay(e.target.value)}
          className="h-9 rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 text-sm outline-none focus:border-primary"
        />
      ) : null}
      {mode === 'month' ? (
        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
          className="h-9 rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 text-sm outline-none focus:border-primary"
        />
      ) : null}
      {mode === 'year' ? (
        <select
          value={year}
          onChange={(e) => setYear(e.target.value)}
          className="h-9 rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 text-sm outline-none focus:border-primary"
        >
          {['2024', '2025', '2026'].map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
      ) : null}
    </div>
  )
}

export function FinancePage() {
  const products = useProductStore((s) => s.products)
  const orders = usePosStore((s) => s.orders)
  const activeOrders = orders.filter((o) => o.status !== 'cancelled')

  const [chartMode, setChartMode] = useState<PeriodMode>('month')
  const [chartDay, setChartDay] = useState(todayIso())
  const [chartMonth, setChartMonth] = useState(currentMonth())
  const [chartYear, setChartYear] = useState(currentYear())

  const [reportMode, setReportMode] = useState<PeriodMode>('month')
  const [reportDay, setReportDay] = useState(todayIso())
  const [reportMonth, setReportMonth] = useState(currentMonth())
  const [reportYear, setReportYear] = useState(currentYear())

  const chartOrders = useMemo(
    () =>
      activeOrders.filter((o) =>
        matchesPeriod(o.isoDate, chartMode, chartDay, chartMonth, chartYear),
      ),
    [activeOrders, chartMode, chartDay, chartMonth, chartYear],
  )

  const chartExpenses = useMemo(
    () =>
      expenses.filter((e) => {
        const iso = expenseIsoById[e.id] ?? ''
        return matchesPeriod(iso, chartMode, chartDay, chartMonth, chartYear)
      }),
    [chartMode, chartDay, chartMonth, chartYear],
  )

  const chartData = useMemo(() => {
    const map = new Map<
      string,
      {
        label: string
        revenue: number
        cogs: number
        collected: number
        unpaid: number
        expenses: number
        profit: number
        finalProfit: number
      }
    >()

    const labelFor = (key: string) => key

    for (const o of chartOrders) {
      const key =
        chartMode === 'day'
          ? o.isoDate
          : chartMode === 'month'
            ? o.isoDate
            : o.isoDate.slice(0, 7)
      const cur = map.get(key) ?? {
        label: labelFor(key),
        revenue: 0,
        cogs: 0,
        collected: 0,
        unpaid: 0,
        expenses: 0,
        profit: 0,
        finalProfit: 0,
      }
      cur.revenue += o.total
      cur.cogs += orderCogs(o, products)
      cur.collected += o.paidAmount
      cur.unpaid += o.remaining
      map.set(key, cur)
    }

    for (const e of chartExpenses) {
      const iso = expenseIsoById[e.id] ?? ''
      const key =
        chartMode === 'day'
          ? iso
          : chartMode === 'month'
            ? iso
            : iso.slice(0, 7)
      if (!key) continue
      const cur = map.get(key) ?? {
        label: labelFor(key),
        revenue: 0,
        cogs: 0,
        collected: 0,
        unpaid: 0,
        expenses: 0,
        profit: 0,
        finalProfit: 0,
      }
      cur.expenses += e.amount
      map.set(key, cur)
    }

    return [...map.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, row]) => {
        const profit = row.revenue - row.cogs
        return {
          ...row,
          profit,
          // Final Profit = Profit − unpaid − expenses
          finalProfit: profit - row.unpaid - row.expenses,
        }
      })
  }, [chartOrders, chartExpenses, chartMode])

  const reportOrders = useMemo(
    () =>
      activeOrders.filter((o) =>
        matchesPeriod(o.isoDate, reportMode, reportDay, reportMonth, reportYear),
      ),
    [activeOrders, reportMode, reportDay, reportMonth, reportYear],
  )

  const reportExpenseList = useMemo(
    () =>
      expenses.filter((e) => {
        const iso = expenseIsoById[e.id] ?? ''
        return matchesPeriod(iso, reportMode, reportDay, reportMonth, reportYear)
      }),
    [reportMode, reportDay, reportMonth, reportYear],
  )

  const revenue = reportOrders.reduce((s, o) => s + o.total, 0)
  const cogs = reportOrders.reduce((s, o) => s + orderCogs(o, products), 0)
  /** Gross profit on sales: Revenue − buying cost. Does not subtract expenses or unpaid. */
  const profit = revenue - cogs
  const collected = reportOrders.reduce((s, o) => s + o.paidAmount, 0)
  const unpaid = reportOrders.reduce((s, o) => s + o.remaining, 0)
  const expenseTotal = reportExpenseList.reduce((s, e) => s + e.amount, 0)
  /** Final Profit = Profit − unpaid − expenses */
  const finalProfit = profit - unpaid - expenseTotal

  const reportPeriod = periodLabel(reportMode, reportDay, reportMonth, reportYear)

  const downloadRevenueReport = () => {
    downloadReportPdf({
      title: 'Revenue Report',
      filename: `revenue-report-${reportPeriod.replace(/\s+/g, '-')}.pdf`,
      documentNo: `REV-${Date.now().toString().slice(-6)}`,
      periodLabel: reportPeriod,
      columns: ['S.No', 'Step', 'What it means', 'Amount (PKR)'],
      rows: [
        [
          1,
          'Sales',
          'Revenue — total selling price of all sales',
          revenue.toFixed(2),
        ],
        [
          2,
          'Sales',
          'Profit — revenue minus buying cost',
          profit.toFixed(2),
        ],
        [
          3,
          'Cash',
          'Collected — money customers already paid',
          collected.toFixed(2),
        ],
        [
          4,
          'Cash',
          'Unpaid — remaining customer balances',
          unpaid.toFixed(2),
        ],
        [
          5,
          'Net',
          'Expenses — shop costs in this period',
          expenseTotal.toFixed(2),
        ],
        [
          6,
          'Net',
          'Final Profit — Profit minus unpaid minus expenses',
          finalProfit.toFixed(2),
        ],
      ],
      amountWords: amountInWords(finalProfit),
      totals: [
        { label: 'Revenue', value: formatCurrency(revenue) },
        { label: 'Profit', value: formatCurrency(profit) },
        {
          label: 'Final Profit',
          value: formatCurrency(finalProfit),
          emphasize: true,
        },
      ],
      note: 'Final Profit = Profit − unpaid − expenses.',
    })
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Finance"
        subtitle="Revenue, profit, unpaid balances, expenses, and final profit"
      />

      <section className="card-surface">
        <div className="flex flex-col gap-3 border-b border-[var(--border-color)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="font-semibold text-[var(--text)]">Finance Overview</h3>
          <PeriodControls
            mode={chartMode}
            setMode={setChartMode}
            day={chartDay}
            setDay={setChartDay}
            month={chartMonth}
            setMonth={setChartMonth}
            year={chartYear}
            setYear={setChartYear}
          />
        </div>
        <div className="h-[320px] w-full p-4">
          {chartData.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value) =>
                    formatCurrency(typeof value === 'number' ? value : Number(value) || 0)
                  }
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#1f6db2"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="collected"
                  name="Collected"
                  stroke="#2a9d8f"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="expenses"
                  name="Expenses"
                  stroke="#e76f51"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="profit"
                  name="Profit"
                  stroke="#457b9d"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="finalProfit"
                  name="Final Profit"
                  stroke="#264653"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-[var(--text-muted)]">
              No finance data for this period
            </div>
          )}
        </div>
      </section>

      <section className="card-surface">
        <div className="flex flex-col gap-3 border-b border-[var(--border-color)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-semibold text-[var(--text)]">Revenue Report</h3>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Period: {reportPeriod}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <PeriodControls
              mode={reportMode}
              setMode={setReportMode}
              day={reportDay}
              setDay={setReportDay}
              month={reportMonth}
              setMonth={setReportMonth}
              year={reportYear}
              setYear={setReportYear}
            />
            <Button size="sm" onClick={downloadRevenueReport}>
              <IconDownload size={16} /> Download PDF
            </Button>
          </div>
        </div>

        <div className="space-y-5 p-4">
          {/* 1. Sales */}
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">
                1
              </span>
              <h4 className="text-sm font-semibold text-[var(--text)]">
                Sales performance
              </h4>
            </div>
            <p className="mb-3 text-xs text-[var(--text-muted)]">
              How much you sold, and the margin after buying cost only.
            </p>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-center">
              <div className="rounded-[5px] border border-[var(--border-color)] bg-[var(--light)]/40 p-4">
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  Revenue
                </p>
                <p className="mt-1 text-2xl font-bold text-primary">
                  {formatCurrency(revenue)}
                </p>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  All sales at selling price
                </p>
              </div>
              <span className="hidden text-center text-lg text-[var(--text-muted)] md:block">
                −
              </span>
              <div className="rounded-[5px] border border-[var(--border-color)] p-4">
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  Buying cost
                </p>
                <p className="mt-1 text-2xl font-bold text-[var(--text)]">
                  {formatCurrency(cogs)}
                </p>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  Cost of goods sold
                </p>
              </div>
              <span className="hidden text-center text-lg text-[var(--text-muted)] md:block">
                =
              </span>
              <div className="rounded-[5px] border border-success/30 bg-success/5 p-4">
                <p className="text-xs font-medium text-success">Profit</p>
                <p
                  className={`mt-1 text-2xl font-bold ${profit >= 0 ? 'text-success' : 'text-danger'}`}
                >
                  {formatCurrency(profit)}
                </p>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  Sales margin (before expenses)
                </p>
              </div>
            </div>
          </div>

          {/* 2. Cash */}
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">
                2
              </span>
              <h4 className="text-sm font-semibold text-[var(--text)]">
                Customer payments
              </h4>
            </div>
            <p className="mb-3 text-xs text-[var(--text-muted)]">
              Of the revenue above, how much cash is in hand vs still owed.
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-[5px] border border-[var(--border-color)] p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-xs font-medium text-[var(--text-muted)]">
                    Collected
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {revenue > 0
                      ? `${Math.round((collected / revenue) * 100)}% of revenue`
                      : '—'}
                  </p>
                </div>
                <p className="mt-1 text-2xl font-bold text-success">
                  {formatCurrency(collected)}
                </p>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  Paid by customers
                </p>
              </div>
              <div className="rounded-[5px] border border-[var(--border-color)] p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-xs font-medium text-[var(--text-muted)]">
                    Still unpaid
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {revenue > 0
                      ? `${Math.round((unpaid / revenue) * 100)}% of revenue`
                      : '—'}
                  </p>
                </div>
                <p className="mt-1 text-2xl font-bold text-warning">
                  {formatCurrency(unpaid)}
                </p>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  Customer remaining balance
                </p>
              </div>
            </div>
          </div>

          {/* 3. Final */}
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">
                3
              </span>
              <h4 className="text-sm font-semibold text-[var(--text)]">
                Final profit
              </h4>
            </div>
            <p className="mb-3 text-xs text-[var(--text-muted)]">
              Start from Profit, then subtract unpaid balances and expenses.
            </p>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1.2fr] md:items-center">
              <div className="rounded-[5px] border border-success/30 bg-success/5 p-4">
                <p className="text-xs font-medium text-success">Profit</p>
                <p className="mt-1 text-xl font-bold text-success">
                  {formatCurrency(profit)}
                </p>
              </div>
              <span className="hidden text-center text-lg text-[var(--text-muted)] md:block">
                −
              </span>
              <div className="rounded-[5px] border border-[var(--border-color)] p-4">
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  Unpaid
                </p>
                <p className="mt-1 text-xl font-bold text-warning">
                  {formatCurrency(unpaid)}
                </p>
              </div>
              <span className="hidden text-center text-lg text-[var(--text-muted)] md:block">
                −
              </span>
              <div className="rounded-[5px] border border-[var(--border-color)] p-4">
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  Expenses
                </p>
                <p className="mt-1 text-xl font-bold text-danger">
                  {formatCurrency(expenseTotal)}
                </p>
              </div>
              <span className="hidden text-center text-lg text-[var(--text-muted)] md:block">
                =
              </span>
              <div className="rounded-[5px] border-2 border-primary/40 bg-primary/5 p-4">
                <p className="text-xs font-semibold text-primary">Final Profit</p>
                <p
                  className={`mt-1 text-2xl font-bold ${finalProfit >= 0 ? 'text-primary' : 'text-danger'}`}
                >
                  {formatCurrency(finalProfit)}
                </p>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  Profit − Unpaid − Expenses
                </p>
              </div>
            </div>
          </div>

          {/* Sales detail */}
          <div>
            <h4 className="mb-2 text-sm font-semibold text-[var(--text)]">
              Sales in this period
            </h4>
            <div className="overflow-x-auto rounded-[5px] border border-[var(--border-color)]">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-color)] bg-[var(--light)]/50 text-xs uppercase text-[var(--text-muted)]">
                    <th className="px-3 py-2">Sale ID</th>
                    <th className="px-3 py-2">Customer</th>
                    <th className="px-3 py-2">Date</th>
                    <th className="px-3 py-2">Revenue</th>
                    <th className="px-3 py-2">Collected</th>
                    <th className="px-3 py-2">Unpaid</th>
                  </tr>
                </thead>
                <tbody>
                  {reportOrders.length ? (
                    reportOrders.map((o) => (
                      <tr
                        key={o.id}
                        className="border-b border-[var(--border-color)] last:border-0"
                      >
                        <td className="px-3 py-2 font-medium">{o.id}</td>
                        <td className="px-3 py-2">{o.customer}</td>
                        <td className="px-3 py-2">
                          {o.date} {o.time}
                        </td>
                        <td className="px-3 py-2">{formatCurrency(o.total)}</td>
                        <td className="px-3 py-2 text-success">
                          {formatCurrency(o.paidAmount)}
                        </td>
                        <td className="px-3 py-2 text-warning">
                          {formatCurrency(o.remaining)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-3 py-8 text-center text-[var(--text-muted)]"
                      >
                        No sales in this period
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
