import type { Metadata } from 'next'
import { AppBar, PageTitle } from '@/components/app-bar'
import { Recent } from '@/components/saved-prayers'
import { copy } from '@/lib/copy'

export const metadata: Metadata = { title: copy.recent }

export default function RecentPage() {
  return (
    <div className="page">
      <AppBar>
        <PageTitle>{copy.recent}</PageTitle>
      </AppBar>
      <Recent />
    </div>
  )
}
