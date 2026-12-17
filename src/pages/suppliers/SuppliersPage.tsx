import { IconEdit, IconPlus, IconTrash } from '@tabler/icons-react'
import { useMemo, useState } from 'react'
import type { Supplier } from '@/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { DataTable, type Column } from '@/components/ui/DataTable'
import { Modal } from '@/components/ui/Modal'
import { SearchInput } from '@/components/ui/SearchInput'
import { useSupplierStore } from '@/store/useSupplierStore'

const emptyForm = {
  name: '',
  contact: '',
  address: '',
}

export function SuppliersPage() {
  const suppliers = useSupplierStore((s) => s.suppliers)
  const addSupplier = useSupplierStore((s) => s.addSupplier)
  const updateSupplier = useSupplierStore((s) => s.updateSupplier)
  const removeSupplier = useSupplierStore((s) => s.removeSupplier)

  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Supplier | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return suppliers
    return suppliers.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.contact.toLowerCase().includes(q) ||
        s.address.toLowerCase().includes(q),
    )
  }, [suppliers, query])

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setError('')
    setOpen(true)
  }

  const openEdit = (supplier: Supplier) => {
    setEditing(supplier)
    setForm({
      name: supplier.name,
      contact: supplier.contact,
      address: supplier.address,
    })
    setError('')
    setOpen(true)
  }

  const save = () => {
    if (!form.name.trim()) {
      setError('Supplier name is required')
      return
    }
    if (editing) {
      updateSupplier(editing.id, form)
    } else {
      addSupplier(form)
    }
    setOpen(false)
    setEditing(null)
    setForm(emptyForm)
    setError('')
  }

  const columns: Column<Supplier>[] = [
    {
      key: 'name',
      header: 'Supplier Name',
      render: (row) => (
        <span className="font-medium text-[var(--text)]">{row.name}</span>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      render: (row) => row.contact || '—',
    },
    {
      key: 'address',
      header: 'Address',
      render: (row) => row.address || '—',
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1">
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-[5px] text-[var(--text-muted)] hover:bg-[var(--light)] hover:text-primary"
            onClick={() => openEdit(row)}
            aria-label={`Edit ${row.name}`}
            title="Edit"
          >
            <IconEdit size={16} />
          </button>
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-[5px] text-[var(--text-muted)] hover:bg-[var(--light)] hover:text-danger"
            onClick={() => {
              if (window.confirm(`Delete supplier "${row.name}"?`)) {
                removeSupplier(row.id)
              }
            }}
            aria-label={`Delete ${row.name}`}
            title="Delete"
          >
            <IconTrash size={16} />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Suppliers"
        subtitle="Vendor contacts and purchase supply partners"
        actions={
          <Button onClick={openCreate}>
            <IconPlus size={16} /> New Supplier
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="card-surface p-4">
          <p className="text-sm text-[var(--text-muted)]">Total Suppliers</p>
          <p className="text-2xl font-bold">{suppliers.length}</p>
        </div>
        <div className="card-surface p-4">
          <p className="text-sm text-[var(--text-muted)]">Search</p>
          <SearchInput
            placeholder="Search by name, contact, or address..."
            showShortcut={false}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="mt-2 w-full"
          />
        </div>
      </div>

      <DataTable columns={columns} data={filtered} rowKey={(r) => r.id} />

      <Modal
        open={open}
        onClose={() => {
          setOpen(false)
          setEditing(null)
          setError('')
        }}
        title={editing ? 'Edit Supplier' : 'Add New Supplier'}
        footer={
          <>
            <Button
              variant="light"
              onClick={() => {
                setOpen(false)
                setEditing(null)
                setError('')
              }}
            >
              Cancel
            </Button>
            <Button onClick={save}>{editing ? 'Update' : 'Save'}</Button>
          </>
        }
      >
        <div className="space-y-3">
          {error ? (
            <p className="rounded-[5px] border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
              {error}
            </p>
          ) : null}
          <label className="block space-y-1.5 text-sm">
            <span className="font-medium">Supplier Name</span>
            <input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
              placeholder="e.g. VoltCore Industries"
              required
            />
          </label>
          <label className="block space-y-1.5 text-sm">
            <span className="font-medium">Contact</span>
            <input
              value={form.contact}
              onChange={(e) =>
                setForm((f) => ({ ...f, contact: e.target.value }))
              }
              className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
              placeholder="Phone or contact person"
            />
          </label>
          <label className="block space-y-1.5 text-sm">
            <span className="font-medium">Address</span>
            <textarea
              value={form.address}
              onChange={(e) =>
                setForm((f) => ({ ...f, address: e.target.value }))
              }
              rows={3}
              className="w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 py-2 outline-none focus:border-primary"
              placeholder="Street, city, country"
            />
          </label>
        </div>
      </Modal>
    </div>
  )
}
