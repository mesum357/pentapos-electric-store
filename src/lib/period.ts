export type PeriodMode = 'day' | 'month' | 'year' | 'all'

export function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

export function currentMonth() {
  return new Date().toISOString().slice(0, 7)
}

export function currentYear() {
  return String(new Date().getFullYear())
}

export function matchesPeriod(
  isoDate: string,
  mode: PeriodMode,
  day: string,
  month: string,
  year: string,
) {
  if (mode === 'all') return true
  if (mode === 'day') return isoDate === day
  if (mode === 'month') return isoDate.startsWith(month)
  return isoDate.startsWith(year)
}

export function periodLabel(
  mode: PeriodMode,
  day: string,
  month: string,
  year: string,
) {
  if (mode === 'all') return 'All time'
  if (mode === 'day') return day
  if (mode === 'month') return month
  return year
}
