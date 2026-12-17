import { PageHeader } from '@/components/layout/PageHeader'
import { Badge } from '@/components/ui/Badge'

const notes: {
  id: number
  title: string
  body: string
  time: string
  type: 'warning' | 'info' | 'danger' | 'success'
}[] = []

export function NotificationsPage() {
  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle="Stock alerts, order requests, and store updates"
      />
      <div className="card-surface divide-y divide-[var(--border-color)]">
        {!notes.length ? (
          <p className="px-4 py-8 text-center text-sm text-[var(--text-muted)]">
            No notifications yet
          </p>
        ) : (
          notes.map((n) => (
            <div key={n.id} className="flex items-start gap-3 px-4 py-4">
              <Badge variant={n.type}>{n.type}</Badge>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-[var(--text)]">{n.title}</p>
                <p className="mt-0.5 text-sm text-[var(--text-muted)]">{n.body}</p>
              </div>
              <span className="shrink-0 text-xs text-[var(--text-muted)]">
                {n.time}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
