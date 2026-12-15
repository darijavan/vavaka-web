'use client'

import { useEffect, useState } from 'react'
import { copy } from '@/lib/copy'
import { usePrayers } from '@/lib/dataset-client'
import { arrival } from '@/lib/navigation'
import { type Category, fullTitle, plainText } from '@/lib/prayers'
import { matches, searchPattern } from '@/lib/search'
import { AppBar, BackAction, PageTitle } from './app-bar'
import { EmptyState, ErrorMessage, SectionLabel } from './messages'
import { PrayerRow } from './prayer-row'
import { SearchField } from './search-field'

/** Kept for coming back from a result; opening the page again starts afresh. */
let lastQuery = ''

export function SearchScreen() {
  const [fresh] = useState(() => arrival() === 'push' || arrival() === 'load')
  const [query, setQuery] = useState(fresh ? '' : lastQuery)
  const [searched, setSearched] = useState(query)
  const categories = usePrayers()

  useEffect(() => {
    lastQuery = query
    const timer = setTimeout(() => setSearched(query), 300)
    return () => clearTimeout(timer)
  }, [query])

  return (
    <div className="page">
      <div className="pinned">
        <AppBar leading={<BackAction onBack="/" />}>
          <PageTitle>{copy.searchPrayers}</PageTitle>
        </AppBar>
        <SearchField value={query} onChange={setQuery} autoFocus={fresh} />
      </div>
      {categories instanceof Error ? (
        <ErrorMessage error={categories} />
      ) : (
        categories && <Results categories={categories} query={searched.trim()} />
      )}
    </div>
  )
}

function Results({ categories, query }: { categories: Category[]; query: string }) {
  const pattern = searchPattern(query)
  if (!pattern) return <EmptyState icon="search">{copy.searchPrompt}</EmptyState>

  const found = categories.flatMap((category) =>
    category.prayers
      .filter(
        (p) => matches(pattern, fullTitle(p)) || matches(pattern, p.author) || matches(pattern, plainText(p)),
      )
      .map((prayer) => ({ prayer, categoryName: category.name })),
  )
  if (!found.length) return <EmptyState icon="searchOff">{copy.noResults}</EmptyState>

  return (
    <>
      <SectionLabel className="result-count">{`Valiny ${found.length}`}</SectionLabel>
      <ul className="list prayer-list">
        {found.map(({ prayer, categoryName }) => (
          <PrayerRow
            key={prayer.id}
            prayer={prayer}
            categoryName={categoryName}
            found={{ prayer, pattern, query }}
          />
        ))}
      </ul>
    </>
  )
}
