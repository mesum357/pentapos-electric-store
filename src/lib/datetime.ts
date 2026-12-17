/** Format ISO yyyy-mm-dd to display date used on invoices. */
export function displayDateFromIso(iso: string) {
  if (!iso) return ''
  const d = new Date(`${iso}T12:00:00`)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

/** Format HH:MM or HH:MM:SS (from time input) to display time. */
export function displayTimeFromInput(value: string) {
  if (!value) return ''
  const [hRaw, mRaw, sRaw] = value.split(':')
  const h = Number(hRaw)
  const m = Number(mRaw)
  const s = Number(sRaw ?? 0)
  if (Number.isNaN(h) || Number.isNaN(m) || Number.isNaN(s)) return value
  const d = new Date()
  d.setHours(h, m, s, 0)
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}
