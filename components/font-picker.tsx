'use client'

import { copy } from '@/lib/copy'
import { type ReaderFont, readerFont, saveSetting } from '@/lib/storage'

const fonts: [ReaderFont, string][] = [
  ['serif', 'Serif'],
  ['sans', 'Sans serif'],
]

/** Chooses between the reader's fonts, each named in its own letters. */
export function FontPicker() {
  const selected = readerFont.use()
  return (
    <div className="font-picker" role="radiogroup" aria-label={copy.font}>
      {fonts.map(([font, label]) => (
        <Choice key={font} name="font" checked={selected === font} onChoose={() => saveSetting(readerFont, font)}>
          <span className={`ink ${font}`}>{label}</span>
        </Choice>
      ))}
    </div>
  )
}

/** A native radio button drawn as its children. */
export function Choice({
  name,
  checked,
  onChoose,
  children,
}: {
  name: string
  checked: boolean
  onChoose: () => void
  children: React.ReactNode
}) {
  return (
    <label className="choice">
      <input type="radio" name={name} className="visually-hidden" checked={checked} onChange={onChoose} />
      {children}
    </label>
  )
}
