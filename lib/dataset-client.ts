'use client'

import { useEffect } from 'react'
import type { Category } from './prayers'
import { createSignal } from './signal'

// Every prayer, for the pages that can't be prerendered: search, bookmarks,
// recent prayers and the split view's reader.
const dataset = createSignal<Category[] | Error | null>(null)
let loading = false

export async function loadPrayers() {
  if (loading || Array.isArray(dataset.get())) return
  loading = true
  dataset.set(null)
  try {
    const response = await fetch('/prayers.json')
    if (!response.ok) throw new Error(`${response.status} ${response.statusText}`)
    dataset.set(await response.json())
  } catch (error) {
    dataset.set(error instanceof Error ? error : new Error(String(error)))
  } finally {
    loading = false
  }
}

/** The prayers, an error, or null while they load. */
export function usePrayers() {
  useEffect(() => void loadPrayers(), [])
  return dataset.use()
}
