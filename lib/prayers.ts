/** What a list row shows of a prayer. */
export type PrayerSummary = {
  id: string
  title: string
  /** Short name shown before the title, such as "Vavaka fohy". */
  label: string | null
  author: string
  wordCount: number
}

export type Prayer = PrayerSummary & {
  category: string
  notes: string | null
  paragraphs: string[]
  /** Indexes of paragraphs that are instructions or footnotes, not prayer text. */
  instructions: number[]
  dropCap: boolean
}

export type Category = { slug: string; name: string; prayers: Prayer[] }

/** The title with its label in front, for places that show plain text. */
export const fullTitle = (p: Pick<Prayer, 'label' | 'title'>) =>
  p.label ? `${p.label} – ${p.title}` : p.title

export const plainText = (p: Prayer) => p.paragraphs.join('\n\n')

export const shareText = (p: Prayer) =>
  [fullTitle(p), p.author, ...(p.notes ? [p.notes] : []), ...p.paragraphs].join('\n\n')

export const summary = ({ id, title, label, author, wordCount }: Prayer): PrayerSummary => ({
  id,
  title,
  label,
  author,
  wordCount,
})
