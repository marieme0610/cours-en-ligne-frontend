import { Radio } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { liveStatusLabels, liveStatusVariants } from './liveFormat'

export function LiveStatusBadge({ status }) {
  return (
    <Badge variant={liveStatusVariants[status]}>
      {status === 'live' && <Radio aria-hidden="true" />}
      {liveStatusLabels[status] ?? status}
    </Badge>
  )
}
