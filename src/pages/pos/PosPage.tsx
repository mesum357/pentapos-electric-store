import { IconPrinter } from '@tabler/icons-react'
import { useMemo, useState } from 'react'
import type { Order } from '@/types'
import { CartPanel } from '@/components/pos/CartPanel'
import { CategoryTabs } from '@/components/pos/CategoryTabs'
import { PaymentModal } from '@/components/pos/PaymentModal'
import { ProductGrid } from '@/components/pos/ProductGrid'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { SearchInput } from '@/components/ui/SearchInput'
import { useCategoryStore } from '@/store/useCategoryStore'
import { usePosStore } from '@/store/usePosStore'
import { useProductStore } from '@/store/useProductStore'

export function PosPage() {
  const addToCart = usePosStore((s) => s.addToCart)
  const products = useProductStore((s) => s.products)
  const categoryList = useCategoryStore((s) => s.categories)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [payOpen, setPayOpen] = useState(false)
  const [lastOrder, setLastOrder] = useState<Order | null>(null)

  const categories = useMemo(
    () => ['All', ...categoryList.map((c) => c.name)],
    [categoryList],
  )

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchCat = category === 'All' || p.category === category
      const q = query.trim().toLowerCase()
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
      return matchCat && matchQ
    })
  }, [category, query, products])

  const handlePrint = () => {
    if (!lastOrder) return
    window.print()
  }

  return (
    <div>
      <PageHeader
        title="Point of Sale"
        subtitle="Sell products with live stock and cart totals"
        actions={
          <Button variant="outline" size="sm" onClick={handlePrint} disabled={!lastOrder}>
            <IconPrinter size={16} />
            Print Last Receipt
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-8">
          <div className="card-surface space-y-3 p-4">
            <SearchInput
              placeholder="Search products, SKU, brand..."
              showShortcut={false}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <CategoryTabs
              categories={categories}
              active={category}
              onChange={setCategory}
            />
          </div>
          <ProductGrid products={filtered} onAdd={addToCart} />
        </div>

        <div className="xl:col-span-4 xl:sticky xl:top-[calc(var(--topbar-height)+16px)] xl:h-[calc(100dvh-var(--topbar-height)-48px)]">
          <CartPanel onCheckout={() => setPayOpen(true)} />
        </div>
      </div>

      <PaymentModal
        open={payOpen}
        onClose={() => setPayOpen(false)}
        onComplete={(order) => setLastOrder(order)}
      />
    </div>
  )
}
