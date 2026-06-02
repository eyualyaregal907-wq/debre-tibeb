import type { ReactNode } from 'react'

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string
  subtitle?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h1 className="font-serif text-2xl font-bold text-qred-700 md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink-soft">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function Card({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return <div className={`card p-5 ${className}`}>{children}</div>
}

export function Pill({
  children,
  tone = 'gold',
}: {
  children: ReactNode
  tone?: 'gold' | 'red' | 'green' | 'neutral'
}) {
  const tones: Record<string, string> = {
    gold: 'bg-gold-100 text-gold-800',
    red: 'bg-qred-50 text-qred-700',
    green: 'bg-emerald-50 text-emerald-700',
    neutral: 'bg-cream-200 text-ink-soft',
  }
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>
      {children}
    </span>
  )
}

export function Button({
  children,
  onClick,
  variant = 'primary',
  type = 'button',
  className = '',
  disabled,
}: {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'ghost'
  type?: 'button' | 'submit'
  className?: string
  disabled?: boolean
}) {
  const variants: Record<string, string> = {
    primary: 'bg-qred-700 text-cream-100 hover:bg-qred-600 shadow',
    secondary: 'bg-gold-400 text-qred-800 hover:bg-gold-300 shadow',
    ghost: 'bg-transparent text-qred-700 hover:bg-qred-50',
  }
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  )
}

export function EmptyState({ icon, title, hint }: { icon?: ReactNode; title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-cream-300 px-6 py-10 text-center">
      {icon && <div className="mb-3 text-gold-500">{icon}</div>}
      <p className="font-serif text-lg text-qred-700">{title}</p>
      {hint && <p className="mt-1 max-w-xs text-sm text-ink-soft">{hint}</p>}
    </div>
  )
}
