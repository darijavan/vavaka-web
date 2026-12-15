'use client'

import { copy } from '@/lib/copy'
import { usePrayers } from '@/lib/dataset-client'
import { openPrayerId, useSplit } from '@/lib/navigation'
import { ErrorMessage } from './messages'
import { MissingPrayer, Reader, ReaderMessage } from './reader'

/**
 * The prayer open beside the list, or over it once the window has become too
 * narrow for both.
 */
export function PaneReader() {
  const prayerId = openPrayerId.use()
  const split = useSplit()
  const categories = usePrayers()
  const close = () => openPrayerId.set(null)

  let content
  if (!prayerId) content = <Welcome />
  else if (!Array.isArray(categories))
    content = (
      <ReaderMessage embedded={split} onBack={close}>
        {categories && <ErrorMessage error={categories} />}
      </ReaderMessage>
    )
  else {
    const category = categories.find((c) => c.prayers.some((p) => p.id === prayerId))
    const prayer = category?.prayers.find((p) => p.id === prayerId)
    content =
      category && prayer ? (
        <Reader prayer={prayer} categoryName={category.name} embedded={split} onBack={close} />
      ) : (
        <MissingPrayer embedded={split} onBack={close} />
      )
  }

  // A new one for each prayer, which starts at its top.
  return (
    <section key={prayerId} className="reader-pane">
      {content}
    </section>
  )
}

/** Outline of the nine-pointed star. */
const star = Array.from({ length: 18 }, (_, i) => {
  const radius = i % 2 ? 20 * 0.84 : 20
  const angle = -Math.PI / 2 + (i * Math.PI) / 9
  return `${(20 + Math.cos(angle) * radius).toFixed(2)},${(20 + Math.sin(angle) * radius).toFixed(2)}`
}).join(' ')

const Welcome = () => (
  <div className="centred welcome">
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
      <polygon points={star} />
    </svg>
    <h2>{copy.welcomeTitle}</h2>
    <p>{copy.welcome}</p>
  </div>
)
