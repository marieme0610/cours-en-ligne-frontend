import { IconInput } from '@/components/app/IconInput'
import { Label } from '@/components/ui/label'

/**
 * Un champ complet : label + champ avec icône + erreur (ou aide).
 * L'erreur est reliée au champ par aria-describedby : un lecteur d'écran la lit avec le champ.
 */
export function FormField({ id, label, icon, error, hint, ...inputProps }) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <IconInput icon={icon} id={id} name={id} aria-invalid={Boolean(error)} aria-describedby={describedBy} {...inputProps} />
      {error && <p id={`${id}-error`} className="text-xs font-semibold text-destructive">{error}</p>}
      {!error && hint && <p id={`${id}-hint`} className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}
