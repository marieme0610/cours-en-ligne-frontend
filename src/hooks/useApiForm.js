import { useState } from 'react'
import { messageOf } from '@/api/client'

/**
 * L'état commun à tous les formulaires qui appellent l'API :
 * envoi en cours, erreurs par champ (Zod du back), erreur générale.
 * `submit(action)` renvoie { ok: true, data } ou { ok: false }.
 */
export function useApiForm() {
  const [saving, setSaving] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')

  async function submit(action) {
    setSaving(true)
    setFieldErrors({})
    setFormError('')
    try {
      return { ok: true, data: await action() }
    } catch (error) {
      if (error.code === 'VALIDATION_ERROR') setFieldErrors(error.details?.fieldErrors ?? {})
      else setFormError(messageOf(error))
      return { ok: false, error }
    } finally {
      setSaving(false)
    }
  }

  // Le premier message d'erreur d'un champ, ou undefined
  const errorOf = (field) => fieldErrors[field]?.[0]

  return { saving, formError, errorOf, submit }
}
