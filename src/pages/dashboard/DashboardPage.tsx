import {
  IconBox,
  IconCalendar,
  IconCurrencyDollar,
  IconEye,
  IconPackage,
  IconReceipt,
  IconWallet,
} from '@tabler/icons-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BarChartCard } from '@/components/charts/BarChartCard'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge } from '@/components/ui/Badge'
import { StatCard } from '@/components/ui/StatCard'
import { topCategories } from '@/data/dashboard'
import { expenses, expenseIsoById } from '@/data/expenses'
import { useCategoryStore } from '@/store/useCategoryStore'
import { useProductStore } from '@/store/useProductStore'
import { formatCurrency } from '@/lib/format'
import { currentMonth, todayIso } from '@/lib/period'
import { usePosStore } from '@/store/usePosStore'
import { useStockStore } from '@/store/useStockStore'
import type { StatMetric } from '@/types'

const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

type DashPeriod = 'day' | 'month'

export function DashboardPage() {
  const orders = usePosStore((s) => s.orders)
  const receipts = useStockStore((s) => s.receipts)
  const categories = useCategoryStore((s) => s.categories)
  const products = useProductStore((s) => s.products)
  const activeOrders = orders.filter((o) => o.status !== 'cancelled')

  const [period, setPeriod] = useState<DashPeriod>('day')
  const [day, setDay] = useState(todayIso())
  const [month, setMonth] = useState(currentMonth())

  const categoryCount = categories.length
  const inStockItems = products.filter((p) => p.stock > 0).length

  const periodSales = useMemo(
    () =>
      activeOrders.filter((o) =>
        period === 'day' ? o.isoDate === day : o.isoDate.startsWith(month),
      ),
    [activeOrders, period, day, month],
  )

  const periodSaleTotal = periodSales.reduce((s, o) => s + o.total, 0)

  const periodExpenses = useMemo(
    () =>
      expenses.filter((e) => {
        const iso = expenseIsoById[e.id] ?? ''
        return period === 'day' ? iso === day : iso.startsWith(month)
      }),
    [period, day, month],
  )

  const periodExpenseTotal = periodExpenses.reduce((s, e) => s + e.amount, 0)

  const saleLabel = period === 'day' ? "Today's Sale" : "Month's Sale"
  const expenseLabel = period === 'day' ? "Today's Expense" : "Month's Expense"

  const categoryStat: StatMetric = {
    label: 'Total Categories',
    value: String(categoryCount),
    change: 0,
    accent: 'blue',
    sparkline: [3, 3, 4, 4, 5, 5, 5, 6, 6, 6, 6, categoryCount],
  }

  const stockStat: StatMetric = {
    label: 'In Stock Items',
    value: String(inStockItems),
    change: 0,
    accent: 'teal',
    sparkline: [10, 11, 10, 12, 11, 12, 13, 12, 13, 14, 13, inStockItems],
  }

  const saleStat: StatMetric = {
    label: saleLabel,
    value: formatCurrency(periodSaleTotal),
    change: 0,
    accent: 'purple',
    sparkline: [20, 24, 18, 28, 26, 30, 22, 34, 32, 36, 28, Math.max(periodSaleTotal, 1)],
  }

  const expenseStat: StatMetric = {
    label: expenseLabel,
    value: formatCurrency(periodExpenseTotal),
    change: 0,
    accent: 'orange',
    sparkline: [
      12,
      14,
      10,
      16,
      18,
      14,
      20,
      16,
      12,
      18,
      15,
      Math.max(periodExpenseTotal, 1),
    ],
  }

  const salesByMonth = useMemo(() => {
    const year = month.slice(0, 4)
    return MONTH_LABELS.map((label, i) => {
      const key = `${year}-${String(i + 1).padStart(2, '0')}`
      const invoices = activeOrders.filter((o) =>
        o.isoDate.startsWith(key),
      ).length
      return { month: label, invoices }
    })
  }, [activeOrders, month])

  const totalInvoicesYear = salesByMonth.reduce((s, r) => s + r.invoices, 0)
  const recentStockIns = receipts.slice(0, 5)
  const latest = orders.slice(0, 5)

  return (
    <div>
      <PageHeader
        title="Welcome, Admin"
        subtitle={
          <span>
            K-Yar Electronics overview — {periodSales.length} sale
            {periodSales.length === 1 ? '' : 's'} in selected period,{' '}
            <Link to="/sales-report" className="text-primary underline">
              View Details
            </Link>
          </span>
        }
        actions={
          <div className="inline-flex h-9 items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--card-bg)] px-3 text-sm shadow-sm">
            <IconCalendar size={16} className="text-primary" />
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as DashPeriod)}
              className="border-0 bg-transparent outline-none"
              aria-label="Filter by day or month"
            >
              <option value="day">Day</option>
              <option value="month">Month</option>
            </select>
            {period === 'day' ? (
              <input
                type="date"
                value={day}
                onChange={(e) => setDay(e.target.value)}
                className="max-w-[140px] border-0 bg-transparent outline-none"
                aria-label="Select day"
              />
            ) : (
              <input
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="max-w-[140px] border-0 bg-transparent outline-none"
                aria-label="Select month"
              />
            )}
          </div>
        }
      />

      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          metric={categoryStat}
          icon={<IconPackage size={18} />}
          hint={`${products.length} products in catalog`}
          hideChange
        />
        <StatCard
          metric={stockStat}
          icon={<IconBox size={18} />}
          hint="Products with stock on hand"
          hideChange
        />
        <StatCard
          metric={saleStat}
          icon={<IconCurrencyDollar size={18} />}
          hint={`${periodSales.length} invoice${periodSales.length === 1 ? '' : 's'}`}
          hideChange
        />
        <StatCard
          metric={expenseStat}
          icon={<IconWallet size={18} />}
          hint={`${periodExpenses.length} entr${periodExpenses.length === 1 ? 'y' : 'ies'}`}
          hideChange
        />
      </div>

      <div className="mb-5 grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="card-surface xl:col-span-5">
          <div className="flex items-center justify-between border-b border-[var(--border-color)] px-4 py-3">
            <h3 className="font-semibold text-[var(--text)]">Recent Stock Ins</h3>
            <Link to="/stock-in-report" className="text-sm text-primary">
              All Stock Ins
            </Link>
          </div>
          <div className="divide-y divide-[var(--border-color)]">
            {recentStockIns.length ? (
              recentStockIns.map((receipt) => (
                <div
                  key={receipt.id}
                  className="flex items-center gap-3 px-4 py-3"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[5px] bg-primary/10 text-primary">
                    <IconReceipt size={20} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-[var(--text)]">
                      {receipt.supplier}
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                      <span className="inline-flex items-center gap-1">
                        <IconCalendar size={12} /> {receipt.date}
                      </span>
                      <span>{receipt.time}</span>
                      <span>
                        {receipt.items.reduce((s, i) => s + i.qty, 0)} items
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-[var(--text)]">
                      {formatCurrency(receipt.totalCost)}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {receipt.id}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="px-4 py-8 text-center text-sm text-[var(--text-muted)]">
                No stock-in receipts yet
              </p>
            )}
          </div>
        </div>

        <div className="xl:col-span-7">
          <BarChartCard
            title="Sales Statistics"
            data={salesByMonth}
            bars={[
              { key: 'invoices', name: 'Sales invoices', color: '#1F6DB2' },
            ]}
            action={
              <Link
                to="/sales-report"
                className="inline-flex h-8 items-center rounded-[5px] border border-primary px-3 text-sm font-medium text-primary"
              >
                View All
              </Link>
            }
            footer={
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <p className="font-semibold text-[var(--text)]">
                  Total invoices ({month.slice(0, 4)}):{' '}
                  <span className="text-primary">{totalInvoicesYear}</span>
                </p>
                <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#1F6DB2]" /> Sales
                  invoices / month
                </span>
              </div>
            }
          />
        </div>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="card-surface lg:col-span-1">
          <div className="border-b border-[var(--border-color)] px-4 py-3">
            <h3 className="font-semibold text-[var(--text)]">Top Categories</h3>
          </div>
          <div className="space-y-3 p-4">
            {topCategories.map((cat) => (
              <div key={cat.name}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="text-[var(--text)]">{cat.name}</span>
                  <span className="font-medium text-[var(--text-muted)]">
                    {cat.value}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[var(--light)]">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(cat.value / 128) * 100}%`,
                      background: cat.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card-surface lg:col-span-2">
          <div className="flex items-center justify-between border-b border-[var(--border-color)] px-4 py-3">
            <h3 className="font-semibold text-[var(--text)]">
              Latest Product Sales
            </h3>
            <Link to="/sales-report" className="text-sm text-primary">
              View All
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-color)] text-xs uppercase text-[var(--text-muted)]">
                  <th className="px-4 py-3 font-semibold">Order</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {latest.map((order) => (
                  <tr
                    key={order.id}
                    className="border-b border-[var(--border-color)] last:border-0"
                  >
                    <td className="px-4 py-3 font-medium text-[var(--text)]">
                      {order.id}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <img
                          src={order.customerAvatar}
                          alt=""
                          className="h-8 w-8 rounded-full object-cover"
                        />
                        <span>{order.customer}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">{formatCurrency(order.total)}</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          order.status === 'completed'
                            ? 'success'
                            : order.status === 'pending'
                              ? 'warning'
                              : order.status === 'cancelled'
                                ? 'danger'
                                : 'muted'
                        }
                      >
                        {order.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        to="/sales-report"
                        className="flex h-8 w-8 items-center justify-center rounded-[5px] bg-[var(--light)] text-primary"
                        aria-label="View"
                      >
                        <IconEye size={16} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
