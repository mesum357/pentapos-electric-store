import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'outline' | 'ghost' | 'danger' | 'light' | 'success'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: Variant
  size?: Size
  fullWidth?: boolean
}

const variants: Record<Variant, string> = {
  primary:
    'bg-primary text-white hover:brightness-95 border border-transparent',
  outline:
    'bg-transparent text-primary border border-primary hover:bg-[rgba(var(--primary-rgb),0.08)]',
  ghost:
    'bg-transparent text-[var(--text)] border border-transparent hover:bg-[var(--light)]',
  danger: 'bg-danger text-white border border-transparent hover:brightness-95',
  light:
    'bg-[var(--light)] text-[var(--gray-700)] border border-transparent hover:bg-[var(--gray-200)]',
  success:
    'bg-success text-white border border-transparent hover:brightness-95',
}

const sizes: Record<Size, string> = {
  sm: 'h-8 px-3 text-xs',
  md: 'h-9 px-4 text-sm',
  lg: 'h-11 px-5 text-sm',
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth,
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-[5px] font-medium transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
