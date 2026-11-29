import { useState } from 'react'
import { CourseArt } from '@/components/brand/CourseArt'
import { categoryStyle } from '@/lib/course'

/**
 * L'image d'un cours : l'image de couverture choisie par le formateur,
 * ou l'illustration générée aux couleurs de la catégorie.
 * Si l'image ne se charge pas (lien cassé, site qui bloque), on revient à l'illustration.
 */
export function CourseCover({ course, className = '' }) {
  const [broken, setBroken] = useState(false)
  const url = course?.thumbnail_url

  if (url && !broken) {
    return <img src={url} alt="" loading="lazy" onError={() => setBroken(true)} className={`object-cover ${className}`} />
  }
  return <CourseArt color={categoryStyle(course?.category).color} className={className} />
}