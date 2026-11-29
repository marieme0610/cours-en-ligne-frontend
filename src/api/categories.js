import { request } from '@/api/client'

export function listCategories() {
  return request('/categories', { auth: true })
}

export function createCategory(name) {
  return request('/categories', { method: 'POST', body: { name }, auth: true })
}
