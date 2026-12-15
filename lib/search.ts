// Characters a search treats as the same: phone keyboards type curly
// apostrophes where the prayers have straight ones, and accents are often
// left out.
const sameInSearch = [
  "'‘’ʼ",
  'aàáâãäå',
  'cç',
  'eèéêë',
  'iìíîï',
  'nñ',
  'oòóôõö',
  'uùúûü',
  'yýÿ',
]

/** Matches `query` in any case and with any accents; null when it is empty. */
export function searchPattern(query: string): RegExp | null {
  // Accents typed or pasted as separate characters; the prayers have none.
  const plain = query.replace(/[̀-ͯ]/g, '')
  if (!plain) return null
  let source = plain.replace(/[\\^$.*+?()[\]{}|/]/g, '\\$&')
  for (const same of sameInSearch) source = source.replace(new RegExp(`[${same}]`, 'gi'), `[${same}]`)
  return new RegExp(source, 'giu')
}

export const matches = (pattern: RegExp, text: string) => text.search(pattern) !== -1

export type Segment = { text: string; match: boolean }

/** `text` from `start` to `end`, split around what `pattern` matches in all of it. */
export function segments(text: string, pattern: RegExp | null, start = 0, end = text.length): Segment[] {
  const result: Segment[] = []
  let position = start
  for (const match of pattern ? text.matchAll(pattern) : []) {
    const from = Math.max(match.index, position)
    const to = Math.min(match.index + match[0].length, end)
    if (from >= to) continue
    if (from > position) result.push({ text: text.slice(position, from), match: false })
    result.push({ text: text.slice(from, to), match: true })
    position = to
  }
  if (position < end) result.push({ text: text.slice(position, end), match: false })
  return result
}

/** The words around the first match in `text`, or null without a match. */
export function searchExcerpt(text: string, pattern: RegExp): string | null {
  const match = text.matchAll(pattern).next().value
  if (!match) return null
  // Little enough before the match to keep it on the first two lines.
  let start = match.index <= 30 ? 0 : match.index - 30
  while (start > 0 && !/\s/.test(text[start - 1]!)) start--
  const excerpt = text.slice(start, match.index + match[0].length + 200)
  return `${start === 0 ? '' : '…'}${excerpt}`.replace(/\s+/g, ' ')
}
