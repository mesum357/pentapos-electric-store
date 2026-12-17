import { IconCalendar } from '@tabler/icons-react'

interface DateRangePickerProps {
  value?: string
  onChange?: (value: string) => void
}

export function DateRangePicker({
  value = '11 Dec 26 to 12 Dec 26',
  onChange,
}: DateRangePickerProps) {
  return (
    <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--card-bg)] px-3.5 text-sm text-[var(--text)] shadow-sm">
      <IconCalendar size={16} className="text-primary" />
      <input
        readOnly
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        className="w-[160px] cursor-pointer border-0 bg-transparent outline-none"
        aria-label="Select date range"
      />
    </label>
  )
}
