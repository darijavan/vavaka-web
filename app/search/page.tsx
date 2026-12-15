import type { Metadata } from 'next'
import { SearchScreen } from '@/components/search-screen'
import { copy } from '@/lib/copy'

export const metadata: Metadata = { title: copy.searchPrayers }

export default function SearchPage() {
  return <SearchScreen />
}
