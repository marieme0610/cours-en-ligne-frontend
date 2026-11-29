import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { fieldControl } from './input'

/** Le <select> du navigateur, habillé comme les autres champs (shadcn "native-select"). */
export function NativeSelect({ className, children, ...props }) {
  return (
    <div className="relative">
      <select className={cn(fieldControl, 'h-11 appearance-none pr-10 pl-4 [&>option]:bg-popover', className)} {...props}>
        {children}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  )
}
