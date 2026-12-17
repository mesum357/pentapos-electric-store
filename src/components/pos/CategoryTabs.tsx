interface CategoryTabsProps {
  categories: string[]
  active: string
  onChange: (value: string) => void
}

export function CategoryTabs({ categories, active, onChange }: CategoryTabsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {categories.map((cat) => (
        <button
          key={cat}
          type="button"
          onClick={() => onChange(cat)}
          className={`rounded-[5px] px-3 py-1.5 text-sm font-medium transition ${
            active === cat
              ? 'bg-primary text-white'
              : 'bg-[var(--light)] text-[var(--text)] hover:bg-[rgba(var(--primary-rgb),0.12)]'
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  )
}
