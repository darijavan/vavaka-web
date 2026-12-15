import type { Metadata } from 'next'
import { AppBar, PageTitle } from '@/components/app-bar'
import { Favorites } from '@/components/saved-prayers'
import { copy } from '@/lib/copy'

export const metadata: Metadata = { title: copy.favorites }

export default function FavoritesPage() {
  return (
    <div className="page">
      <AppBar>
        <PageTitle>{copy.favorites}</PageTitle>
      </AppBar>
      <Favorites />
    </div>
  )
}
