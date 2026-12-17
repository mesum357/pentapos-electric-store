import {
  IconArrowDownLeft,
  IconArrowUpRight,
  IconBox,
  IconCurrencyDollar,
  IconShoppingCart,
  IconUsers,
} from '@tabler/icons-react'
import type { ReactNode } from 'react'
import type { AccentColor, StatMetric } from '@/types'
import { formatPercent } from '@/lib/format'
import { Sparkline } from '@/components/charts/Sparkline'
import { Badge } from './Badge'

const accentMap: Record<AccentColor, { color: string; bg: string }> = {
  blue: { color: '#1F6DB2', bg: '#1F6DB2' },
  orange: { color: '#E85D04', bg: '#E85D04' },
  purple: { color: '#7B2CBF', bg: '#7B2CBF' },
  teal: { color: '#0D9488', bg: '#0D9488' },
  green: { color: '#0D7858', bg: '#0D7858' },
  danger: { color: '#E74C3C', bg: '#E74C3C' },
}

const defaultIcons: Record<string, ReactNode> = {
  Customers: <IconUsers size={18} />,
  Orders: <IconShoppingCart size={18} />,
  Products: <IconBox size={18} />,
  'Total Products': <IconBox size={18} />,
  'In Stock Items': <IconBox size={18} />,
  'Appliances Sold': <IconBox size={18} />,
  'Stock In': <IconArrowDownLeft size={18} />,
  'Stock Out': <IconArrowUpRight size={18} />,
  Revenue: <IconCurrencyDollar size={18} />,
}

interface StatCardProps {
  metric: StatMetric
  icon?: ReactNode
  /** Optional note under the value (e.g. category count). */
  hint?: string
  /** Hide the change badge when the metric is a plain count. */
  hideChange?: boolean
}

export function StatCard({ metric, icon, hint, hideChange }: StatCardProps) {
  const accent = accentMap[metric.accent]
  const positive = metric.change >= 0

  return (
    <div className="card-surface flex flex-col pb-2">
      <div className="flex items-start justify-between gap-3 px-4 pt-4 pb-1">
        <div className="flex items-center gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white"
            style={{ background: accent.bg }}
          >
            {icon ?? defaultIcons[metric.label] ?? <IconBox size={18} />}
          </span>
          <div>
            <p className="text-sm text-[var(--text-muted)]">{metric.label}</p>
            <p className="text-xl font-bold text-[var(--text)]">{metric.value}</p>
            {hint ? (
              <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">{hint}</p>
            ) : null}
          </div>
        </div>
        {!hideChange ? (
          <Badge variant={positive ? 'success' : 'danger'}>
            {formatPercent(metric.change)}
          </Badge>
        ) : null}
      </div>
      <div className="px-2 pt-1">
        <Sparkline data={metric.sparkline} color={accent.color} />
      </div>
    </div>
  )
}
