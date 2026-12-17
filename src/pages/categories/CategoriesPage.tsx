import { IconPlus, IconTrash } from '@tabler/icons-react'
import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { useCategoryStore } from '@/store/useCategoryStore'
import { useProductStore } from '@/store/useProductStore'

const badgeVariant = {
  blue: 'info',
  orange: 'orange',
  purple: 'purple',
  teal: 'teal',
  green: 'success',
  danger: 'danger',
} as const

export function CategoriesPage() {
  const categories = useCategoryStore((s) => s.categories)
  const addCategory = useCategoryStore((s) => s.addCategory)
  const removeCategory = useCategoryStore((s) => s.removeCategory)
  const products = useProductStore((s) => s.products)

  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')

  const counts = useMemo(() => {
    const map = new Map<string, number>()
    for (const p of products) {
      map.set(p.category, (map.get(p.category) || 0) + 1)
    }
    return map
  }, [products])

  const save = () => {
    if (!name.trim()) {
      setError('Category name is required')
      return
    }
    const entry = addCategory({ name, description })
    if (!entry) {
      setError('A category with this name already exists')
      return
    }
    setOpen(false)
    setName('')
    setDescription('')
    setError('')
  }

  return (
    <div>
      <PageHeader
        title="Categories"
        subtitle="Organize inventory by product family"
        actions={
          <Button
            onClick={() => {
              setError('')
              setName('')
              setDescription('')
              setOpen(true)
            }}
          >
            <IconPlus size={16} /> Add New Category
          </Button>
        }
      />

      {!categories.length ? (
        <div className="card-surface px-4 py-10 text-center text-sm text-[var(--text-muted)]">
          No categories yet. Add one to use it on Stock In and Sales.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((cat) => {
            const productCount = counts.get(cat.name) ?? cat.productCount
            return (
              <div key={cat.id} className="card-surface p-4">
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1.5">
                    <h3 className="font-semibold text-[var(--text)]">{cat.name}</h3>
                    <Badge variant={badgeVariant[cat.color]}>
                      {productCount} items
                    </Badge>
                  </div>
                  <button
                    type="button"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[5px] text-[var(--text-muted)] hover:bg-[var(--light)] hover:text-danger"
                    onClick={() => {
                      if (window.confirm(`Delete category "${cat.name}"?`)) {
                        removeCategory(cat.id)
                      }
                    }}
                    aria-label={`Delete ${cat.name}`}
                  >
                    <IconTrash size={16} />
                  </button>
                </div>
                <p className="text-sm text-[var(--text-muted)]">
                  {cat.description || 'No description'}
                </p>
              </div>
            )
          })}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add New Category"
        footer={
          <>
            <Button variant="light" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save}>Save</Button>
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
            <span className="font-medium">Name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 outline-none focus:border-primary"
              placeholder="e.g. Lighting"
              required
            />
          </label>
          <label className="block space-y-1.5 text-sm">
            <span className="font-medium">
              Description{' '}
              <span className="font-normal text-[var(--text-muted)]">
                (optional)
              </span>
            </span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full rounded-[5px] border border-[var(--border-color)] bg-transparent px-3 py-2 outline-none focus:border-primary"
              placeholder="Short description"
            />
          </label>
        </div>
      </Modal>
    </div>
  )
}
