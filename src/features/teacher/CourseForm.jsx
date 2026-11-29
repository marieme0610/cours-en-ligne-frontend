import { useState } from 'react'
import { Link } from 'react-router-dom'
import { listCategories } from '@/api/categories'
import { CourseArt } from '@/components/brand/CourseArt'
import { LevelLabel } from '@/components/course/LevelLabel'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useApi } from '@/hooks/useApi'
import { useApiForm } from '@/hooks/useApiForm'
import { categoryStyle, levelLabels } from '@/lib/course'

const choiceClass =
  'flex cursor-pointer items-center gap-3 rounded-2xl border border-input bg-secondary px-4 py-3 text-sm font-medium transition-colors hover:border-primary/40 has-[:checked]:border-primary has-[:checked]:bg-accent'

function FieldError({ id, message }) {
  if (!message) return null
  return <p id={id} className="text-xs font-semibold text-destructive">{message}</p>
}

/**
 * Le formulaire d'un cours, partagé par la création et la modification.
 * Champs contrôlés : l'aperçu à droite se met à jour pendant la saisie.
 * `onSubmit(values)` reçoit des données prêtes pour l'API (champs vides → null).
 */
export function CourseForm({ initial, submitLabel, savingLabel, onSubmit, cancelTo }) {
  const categories = useApi(() => listCategories(), [])
  const { saving, formError, errorOf, submit } = useApiForm()
  const [values, setValues] = useState({
    title: initial?.title ?? '',
    description: initial?.description ?? '',
    level: initial?.level ?? 'beginner',
    category_id: initial?.category_id ?? '',
    thumbnail_url: initial?.thumbnail_url ?? '',
  })

  // Un seul gestionnaire pour tous les champs : le name du champ dit quelle valeur changer
  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    await submit(() =>
      onSubmit({
        title: values.title.trim(),
        description: values.description.trim() || null,
        level: values.level,
        category_id: values.category_id || null,
        thumbnail_url: values.thumbnail_url.trim() || null,
      }),
    )
  }

  const selectedCategory = (categories.data ?? []).find((category) => category.id === values.category_id)
  const style = categoryStyle(selectedCategory)

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <Card>
        <CardContent>
          <form className="space-y-6" noValidate onSubmit={handleSubmit}>
            {formError && <Alert variant="destructive"><p>{formError}</p></Alert>}

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="title">Titre</Label>
              <Input id="title" name="title" value={values.title} onChange={handleChange} aria-invalid={Boolean(errorOf('title'))} aria-describedby={errorOf('title') ? 'title-error' : undefined} />
              <FieldError id="title-error" message={errorOf('title')} />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="description" className="flex items-baseline justify-between">Description<span className="text-xs font-medium text-muted-foreground">Facultatif</span></Label>
              <Textarea id="description" name="description" value={values.description} onChange={handleChange} aria-describedby="description-hint" />
              <p id="description-hint" className="text-xs text-muted-foreground">Ce que l’apprenant saura faire à la fin.</p>
              <FieldError id="description-error" message={errorOf('description')} />
            </div>

            <fieldset>
              <legend className="text-sm font-semibold">Niveau</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                {Object.keys(levelLabels).map((level) => (
                  <label key={level} className={choiceClass}>
                    <input type="radio" name="level" value={level} checked={values.level === level} onChange={handleChange} className="accent-primary" />
                    <LevelLabel level={level} />
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-sm font-semibold">Catégorie</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <label className={choiceClass}>
                  <input type="radio" name="category_id" value="" checked={values.category_id === ''} onChange={handleChange} className="accent-primary" />
                  Sans catégorie
                </label>
                {(categories.data ?? []).map((category) => (
                  <label key={category.id} className={choiceClass}>
                    <input type="radio" name="category_id" value={category.id} checked={values.category_id === category.id} onChange={handleChange} className="accent-primary" />
                    <span aria-hidden="true" className={`size-2.5 rounded-full ${categoryStyle(category).dot}`} />
                    {category.name}
                  </label>
                ))}
              </div>
              <FieldError id="category-error" message={errorOf('category_id')} />
            </fieldset>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="thumbnail_url" className="flex items-baseline justify-between">Image de couverture<span className="text-xs font-medium text-muted-foreground">Facultatif</span></Label>
              <Input id="thumbnail_url" name="thumbnail_url" type="url" placeholder="https://…" value={values.thumbnail_url} onChange={handleChange} aria-describedby="thumbnail_url-hint" />
              <p id="thumbnail_url-hint" className="text-xs text-muted-foreground">Une URL https. Sinon, une image est générée.</p>
              <FieldError id="thumbnail-error" message={errorOf('thumbnail_url')} />
            </div>

            <div className="flex flex-wrap gap-3 border-t border-border pt-6">
              <Button type="submit" disabled={saving}>{saving ? savingLabel : submitLabel}</Button>
              <Button asChild variant="ghost"><Link to={cancelTo}>Annuler</Link></Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <aside className="lg:sticky lg:top-36 lg:self-start">
        <p className="mb-3 text-sm font-semibold text-muted-foreground">Aperçu dans le catalogue</p>
        <Card className="overflow-hidden p-2">
          {/^https:\/\//.test(values.thumbnail_url) ? (
            <img src={values.thumbnail_url} alt="" className="aspect-[16/10] w-full rounded-[1.4rem] object-cover" />
          ) : (
            <CourseArt color={style.color} className="aspect-[16/10] w-full rounded-[1.4rem]" />
          )}
          <div className="p-4">
            <LevelLabel level={values.level} className={style.text} />
            <p className="mt-2.5 font-display text-lg font-semibold">{values.title || 'Titre du cours'}</p>
            <p className="mt-1.5 line-clamp-3 text-sm text-muted-foreground">{values.description || 'La description apparaîtra ici.'}</p>
          </div>
        </Card>
      </aside>
    </div>
  )
}
