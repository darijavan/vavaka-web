'use client'

import Link from 'next/link'
import { copy } from '@/lib/copy'
import { openPrayer, openPrayerId, useSplit } from '@/lib/navigation'
import { type Prayer, type PrayerSummary, fullTitle, plainText } from '@/lib/prayers'
import { matches, searchExcerpt, segments } from '@/lib/search'
import { bookmarks, toggleBookmark } from '@/lib/storage'
import { IconButton } from './app-bar'
import { showMessage } from './snackbar'

export function BookmarkStar({ prayerId }: { prayerId: string }) {
  const ids = bookmarks.use()
  const bookmarked = ids?.includes(prayerId) ?? false

  return (
    <IconButton
      icon={bookmarked ? 'star' : 'starBorder'}
      label={bookmarked ? copy.removeBookmark : copy.bookmark}
      className="star"
      onClick={() => {
        try {
          toggleBookmark(prayerId)
        } catch {
          showMessage(copy.bookmarkFailed)
        }
      }}
    />
  )
}

export const Highlighted = ({
  text,
  pattern,
  start,
  end,
}: {
  text: string
  pattern: RegExp | null
  start?: number
  end?: number
}) =>
  // Never reordered, so positions are stable keys.
  segments(text, pattern, start, end).map(({ text: part, match }, index) =>
    match ? <mark key={index}>{part}</mark> : part,
  )

/**
 * A prayer in a list. `categoryName` is shown when rows from several
 * categories are mixed. Rows found by a search highlight its matches; when the
 * title has none, the words around the first match are shown too.
 */
export function PrayerRow({
  prayer,
  categoryName,
  found,
}: {
  prayer: PrayerSummary
  categoryName?: string
  found?: { prayer: Prayer; pattern: RegExp; query: string }
}) {
  const split = useSplit()
  const selected = openPrayerId.use() === prayer.id && split
  const pattern = found?.pattern ?? null
  const title = fullTitle(prayer)
  const labelEnd = title.length - prayer.title.length
  const excerpt = found && !matches(found.pattern, title) ? searchExcerpt(plainText(found.prayer), found.pattern) : null

  return (
    <li className={`prayer-row ${selected ? 'selected' : ''}`}>
      <Link
        href={`/prayers/${prayer.id}`}
        className="ink"
        aria-current={selected || undefined}
        onNavigate={(event) => {
          event.preventDefault()
          openPrayer(prayer.id, found?.query)
        }}
      >
        <span className="row-title">
          {prayer.label && (
            <b>
              <Highlighted text={title} pattern={pattern} end={labelEnd} />
            </b>
          )}
          <Highlighted text={title} pattern={pattern} start={labelEnd} />
        </span>
        {excerpt && (
          <span className="row-excerpt">
            <Highlighted text={excerpt} pattern={pattern} />
          </span>
        )}
        <span className="row-details">
          {categoryName && `${categoryName} · `}
          <Highlighted text={prayer.author} pattern={pattern} />
          {` · ${prayer.wordCount} teny`}
        </span>
      </Link>
      <BookmarkStar prayerId={prayer.id} />
    </li>
  )
}
