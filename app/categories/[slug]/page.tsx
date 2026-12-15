import type { Metadata } from 'next'
import { AppBar, BackAction } from '@/components/app-bar'
import { SectionLabel } from '@/components/messages'
import { PrayerRow } from '@/components/prayer-row'
import { loadCategories } from '@/lib/dataset'
import { summary } from '@/lib/prayers'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => loadCategories().map(({ slug }) => ({ slug }))

const find = async (params: Props['params']) => {
  const { slug } = await params
  return loadCategories().find((c) => c.slug === slug)!
}

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => ({
  title: (await find(params)).name,
})

export default async function CategoryPage({ params }: Props) {
  const category = await find(params)
  const count = `${category.prayers.length} vavaka`
  return (
    <div className="page">
      <AppBar
        startsAtEdge
        // The split view fits the count in the bar.
        actions={<p className="section-label split-only">{count}</p>}
      >
        <BackAction onBack="/" label={category.name} labelIsTitle />
      </AppBar>
      <SectionLabel className="category-count">{`${count} · Malagasy`}</SectionLabel>
      <ul className="list prayer-list category-prayers">
        {category.prayers.map((prayer) => (
          <PrayerRow key={prayer.id} prayer={summary(prayer)} />
        ))}
      </ul>
    </div>
  )
}
