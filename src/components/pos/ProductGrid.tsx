import type { Product } from '@/types'
import { formatCurrency } from '@/lib/format'
import { Badge } from '@/components/ui/Badge'

interface ProductGridProps {
  products: Product[]
  onAdd: (product: Product) => void
}

export function ProductGrid({ products, onAdd }: ProductGridProps) {
  if (!products.length) {
    return (
      <div className="card-surface flex h-40 items-center justify-center text-[var(--text-muted)]">
        No products match your search
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
      {products.map((product) => {
        const disabled = product.stock <= 0
        return (
          <button
            key={product.id}
            type="button"
            disabled={disabled}
            onClick={() => onAdd(product)}
            className="card-surface flex items-center justify-between gap-3 p-3 text-left transition hover:border-primary disabled:cursor-not-allowed disabled:opacity-55"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-[var(--text)]">
                {product.name}
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                {product.category}
                {product.sku ? ` · ${product.sku}` : ''}
              </p>
              <p className="mt-1 font-semibold text-primary">
                {formatCurrency(product.price)}
              </p>
            </div>
            <Badge variant={disabled ? 'danger' : 'success'}>
              {disabled ? 'Out' : `Stock ${product.stock}`}
            </Badge>
          </button>
        )
      })}
    </div>
  )
}
