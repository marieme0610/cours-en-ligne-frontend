import { cn } from '@/lib/utils'

export function Table({ className, ...props }) {
  return (
    <div className="relative w-full overflow-x-auto">
      <table className={cn('w-full caption-bottom text-left text-sm', className)} {...props} />
    </div>
  )
}

export function TableHeader({ className, ...props }) {
  return <thead className={cn('border-b border-border', className)} {...props} />
}

export function TableBody({ className, ...props }) {
  return <tbody className={cn('divide-y divide-border', className)} {...props} />
}

export function TableRow({ className, ...props }) {
  return <tr className={cn('transition-colors hover:bg-secondary', className)} {...props} />
}

export function TableHead({ className, ...props }) {
  return <th scope="col" className={cn('px-5 py-3.5 text-xs font-semibold text-muted-foreground', className)} {...props} />
}

export function TableCell({ className, ...props }) {
  return <td className={cn('px-5 py-4 align-middle', className)} {...props} />
}
