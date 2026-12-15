'use client'

import { copy } from '@/lib/copy'
import { usePrayers } from '@/lib/dataset-client'
import { bookmarks, recentPrayers } from '@/lib/storage'
import { EmptyState, ErrorMessage, SectionLabel } from './messages'
import { PrayerRow } from './prayer-row'

/** Bookmarked prayers in the order of the book. */
export function Favorites() {
  const categories = usePrayers()
  const ids = bookmarks.use()
  if (categories instanceof Error) return <ErrorMessage error={categories} />
  if (!categories || !ids) return null

  const saved = categories.flatMap((c) => c.prayers).filter((p) => ids.includes(p.id))
  return (
    <>
      <SectionLabel className="saved-count">{`${saved.length} vavaka voatahiry`}</SectionLabel>
      {saved.length ? (
        <ul className="list prayer-list">
          {saved.map((prayer) => (
            <PrayerRow key={prayer.id} prayer={prayer} />
          ))}
        </ul>
      ) : (
        <EmptyState icon="starBorder" plain>
          {copy.favoritesEmpty}
        </EmptyState>
      )}
    </>
  )
}

/** Recently opened prayers, newest first. */
export function Recent() {
  const categories = usePrayers()
  const ids = recentPrayers.use()
  if (categories instanceof Error) return <ErrorMessage error={categories} />
  if (!categories || !ids) return null

  const byId = new Map(
    categories.flatMap(({ name, prayers }) => prayers.map((prayer) => [prayer.id, { prayer, categoryName: name }])),
  )
  const opened = ids.flatMap((id) => byId.get(id) ?? [])
  if (!opened.length) return <EmptyState icon="schedule">{copy.recentEmpty}</EmptyState>

  return (
    <ul className="list prayer-list">
      {opened.map(({ prayer, categoryName }) => (
        <PrayerRow key={prayer.id} prayer={prayer} categoryName={categoryName} />
      ))}
    </ul>
  )
}
