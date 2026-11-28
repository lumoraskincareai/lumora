import { apiFetch } from './client'

export interface UserProduct {
  id: string
  customName: string | null
  customBrand: string | null
  openedAt: string | null
  expiresAt: string | null
  quantityTotal: number | null
  quantityLeft: number | null
  quantityUnit: string | null
  isFinished: boolean
  /** Added later: missing on older servers. */
  purchasePrice?: number | null
  purchaseCurrency?: string | null
  purchasedAt?: string | null
  purchasedFrom?: string | null
  createdAt: string
  product: { id: string; name: string; brand: string; category: string; imageUrl?: string | null } | null
}

export interface AddUserProductInput {
  productId?: string
  customName?: string
  customBrand?: string
  category?: string
  openedAt?: string
  expiresAt?: string
  quantityTotal?: number
  quantityUnit?: string
  purchasePrice?: number
  purchaseCurrency?: string
  purchasedAt?: string
  purchasedFrom?: string
}

export function getMyProducts() {
  return apiFetch<UserProduct[]>('/user-products')
}

export function addMyProduct(data: AddUserProductInput) {
  return apiFetch<UserProduct>('/user-products', { method: 'POST', body: JSON.stringify(data) })
}

/** Any detail of a shelf item. A field left out is unchanged; null clears it. */
export interface UpdateUserProductInput {
  isFinished: boolean
  openedAt: string | null
  expiresAt: string | null
  quantityTotal: number | null
  quantityUnit: string | null
  quantityLeft: number | null
  purchasePrice: number | null
  purchaseCurrency: string | null
  purchasedAt: string | null
  purchasedFrom: string | null
}

export function updateMyProduct(id: string, updates: Partial<UpdateUserProductInput>) {
  return apiFetch<UserProduct>(`/user-products/${id}`, { method: 'PATCH', body: JSON.stringify(updates) })
}

export function removeMyProduct(id: string) {
  return apiFetch(`/user-products/${id}`, { method: 'DELETE' })
}

/**
 * Puts each product on the shelf unless it is already there. Best effort: a routine is what the
 * person asked for, so a failure here must not make that fail.
 */
export async function ensureOnShelf(productIds: string[]) {
  try {
    const mine = await getMyProducts()
    const have = new Set(mine.flatMap((up) => (up.product ? [up.product.id] : [])))
    for (const id of productIds) {
      if (have.has(id)) continue
      await addMyProduct({ productId: id })
      have.add(id)
    }
  } catch {
    // ignore
  }
}
