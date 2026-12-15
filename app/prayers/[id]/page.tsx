import type { Metadata } from 'next'
import { Reader } from '@/components/reader'
import { loadCategories } from '@/lib/dataset'
import { fullTitle, plainText } from '@/lib/prayers'

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false
export const generateStaticParams = () =>
  loadCategories().flatMap((category) => category.prayers.map(({ id }) => ({ id })))

const find = async (params: Props['params']) => {
  const { id } = await params
  const category = loadCategories().find((c) => c.prayers.some((p) => p.id === id))!
  return { category, prayer: category.prayers.find((p) => p.id === id)! }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { prayer } = await find(params)
  const title = fullTitle(prayer)
  const text = plainText(prayer).replace(/\s+/g, ' ')
  const description = text.length > 160 ? `${text.slice(0, text.lastIndexOf(' ', 160))}…` : text
  return { title, description, authors: { name: prayer.author }, openGraph: { title, description, type: 'article' } }
}

export default async function PrayerPage({ params }: Props) {
  const { category, prayer } = await find(params)
  return (
    <div className="page">
      <Reader prayer={prayer} categoryName={category.name} />
    </div>
  )
}
