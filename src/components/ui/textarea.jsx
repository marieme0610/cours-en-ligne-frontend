import { cn } from '@/lib/utils'
import { fieldControl } from './input'

export function Textarea({ className, rows = 5, ...props }) {
  return <textarea rows={rows} className={cn(fieldControl, 'px-3.5 py-3 leading-relaxed', className)} {...props} />
}
