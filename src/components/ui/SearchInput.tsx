import { IconCommand, IconSearch } from '@tabler/icons-react'
import type { InputHTMLAttributes } from 'react'

interface SearchInputProps extends InputHTMLAttributes<HTMLInputElement> {
  showShortcut?: boolean
}

export function SearchInput({
  showShortcut = true,
  className = '',
  ...props
}: SearchInputProps) {
  return (
    <div className={`relative flex min-w-0 items-center ${className}`}>
      <IconSearch
        size={16}
        className="pointer-events-none absolute left-3 text-[var(--text-muted)]"
      />
      <input
        type="search"
        className="h-9 w-full rounded-[5px] border border-[var(--border-color)] bg-[var(--card-bg)] py-2 pr-12 pl-9 text-sm text-[var(--text)] outline-none placeholder:text-[var(--text-muted)] focus:border-primary"
        {...props}
      />
      {showShortcut ? (
        <span className="absolute right-1.5 flex h-7 w-7 items-center justify-center rounded-[4px] bg-primary text-white">
          <IconCommand size={14} />
        </span>
      ) : null}
    </div>
  )
}
