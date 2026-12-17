import type { ReactNode } from 'react'

type Variant =
  | 'success'
  | 'danger'
  | 'warning'
  | 'info'
  | 'primary'
  | 'purple'
  | 'orange'
  | 'teal'
  | 'muted'

const styles: Record<Variant, string> = {
  success: 'bg-[#E8F8EA] text-[#09800F]',
  danger: 'bg-[#FDECEC] text-[#E74C3C]',
  warning: 'bg-[#FEF3E6] text-[#E67E22]',
  info: 'bg-[#E8F1FB] text-[#1976D2]',
  primary: 'bg-[rgba(var(--primary-rgb),0.12)] text-primary',
  purple: 'bg-[#F3E8FF] text-[#7B2CBF]',
  orange: 'bg-[#FFF0E6] text-[#E85D04]',
  teal: 'bg-[#E6F7F5] text-[#0D9488]',
  muted: 'bg-[#EEF2F7] text-[#64748B]',
}

interface BadgeProps {
  children: ReactNode
  variant?: Variant
  className?: string
}

export function Badge({ children, variant = 'muted', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-medium ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  )
}
