import { IconBarcode } from '@tabler/icons-react'
import type { RefObject } from 'react'

interface BarcodeScanFieldProps {
  value: string
  onChange: (value: string) => void
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void
  inputRef: RefObject<HTMLInputElement | null>
  placeholder?: string
  label?: string
  hint?: string
}

export function BarcodeScanField({
  value,
  onChange,
  onKeyDown,
  inputRef,
  placeholder = 'Scan barcode…',
  label = 'Barcode scan',
  hint = 'Focus this field and scan — product is added automatically',
}: BarcodeScanFieldProps) {
  return (
    <label className="block space-y-1.5 text-sm">
      <span className="font-medium text-[var(--text)]">{label}</span>
      <div className="relative">
        <IconBarcode
          size={16}
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--text-muted)]"
        />
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          spellCheck={false}
          className="h-10 w-full rounded-[5px] border border-[var(--border-color)] bg-transparent pr-3 pl-10 outline-none focus:border-primary"
          placeholder={placeholder}
        />
      </div>
      {hint ? (
        <span className="text-xs text-[var(--text-muted)]">{hint}</span>
      ) : null}
    </label>
  )
}
