import type { ReactNode } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

interface BarChartCardProps {
  title: string
  data: Record<string, string | number>[]
  bars: { key: string; color: string; name: string }[]
  action?: ReactNode
  footer?: ReactNode
}

export function BarChartCard({
  title,
  data,
  bars,
  action,
  footer,
}: BarChartCardProps) {
  return (
    <div className="card-surface h-full">
      <div className="flex items-center justify-between border-b border-[var(--border-color)] px-4 py-3">
        <h3 className="font-semibold text-[var(--text)]">{title}</h3>
        {action}
      </div>
      {footer ? <div className="px-4 pt-3">{footer}</div> : null}
      <div className="h-[280px] px-2 py-3">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
            <XAxis
              dataKey="month"
              tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                borderRadius: 5,
                border: '1px solid var(--border-color)',
                background: 'var(--card-bg)',
                color: 'var(--text)',
              }}
            />
            <Legend />
            {bars.map((bar) => (
              <Bar
                key={bar.key}
                dataKey={bar.key}
                name={bar.name}
                fill={bar.color}
                radius={[4, 4, 0, 0]}
                maxBarSize={28}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
