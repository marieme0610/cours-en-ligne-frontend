import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

// Copie le lien d'invitation, et l'indique pendant 2 secondes
export function CopyLinkButton({ url, size = 'sm', variant = 'outline' }) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Presse-papiers refusé (page non sécurisée) : on laisse l'utilisateur copier le lien affiché
    }
  }

  return (
    <Button variant={variant} size={size} onClick={handleCopy}>
      {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
      {copied ? 'Lien copié' : 'Copier le lien'}
    </Button>
  )
}
