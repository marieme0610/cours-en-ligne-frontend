import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

export function LogoMark({ className }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" className={cn('size-9', className)}>
      <defs>
        <linearGradient id="logo-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--grad-from)' }} />
          <stop offset=".55" style={{ stopColor: 'var(--grad-via)' }} />
          <stop offset="1" style={{ stopColor: 'var(--grad-to)' }} />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="#141519" />
      <rect x="1" y="1" width="62" height="62" rx="17" fill="none" stroke="#FFFFFF" strokeOpacity=".14" strokeWidth="2" />
      <path d="M16 44 L28 22 L36 34 L48 18" fill="none" stroke="url(#logo-gradient)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Logo({ to = '/' }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5" aria-label="Cours Alygne, accueil">
      <LogoMark />
      <span className="leading-none">
        <span className="block font-display text-[15px] font-semibold tracking-[0.18em]">ALYGNE</span>
        <span className="mt-1 block text-[10px] font-medium text-muted-foreground">Cours en ligne · Sénégal</span>
      </span>
    </Link>
  )
}
