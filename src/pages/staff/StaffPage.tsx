import type { StaffMember } from '@/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge } from '@/components/ui/Badge'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { staff } from '@/data/staff'

export function StaffPage() {
  const columns: Column<StaffMember>[] = [
    {
      key: 'name',
      header: 'Staff',
      render: (row) => (
        <div className="flex items-center gap-3">
          <img src={row.avatar} alt="" className="h-10 w-10 rounded-[5px] object-cover" />
          <div>
            <p className="font-medium">{row.name}</p>
            <p className="text-xs text-[var(--text-muted)]">{row.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'role', header: 'Role', render: (row) => row.role },
    { key: 'phone', header: 'Phone', render: (row) => row.phone },
    { key: 'shift', header: 'Shift', render: (row) => row.shift },
    { key: 'joined', header: 'Joined', render: (row) => row.joined },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge
          variant={
            row.status === 'active'
              ? 'success'
              : row.status === 'on_leave'
                ? 'warning'
                : 'muted'
          }
        >
          {row.status.replace('_', ' ')}
        </Badge>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Staff"
        subtitle="Cashiers, managers, and stock keepers on shift"
      />
      <DataTable columns={columns} data={staff} rowKey={(r) => r.id} />
    </div>
  )
}
