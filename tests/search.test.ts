import { expect, test } from 'vitest'
import { matches, searchExcerpt, searchPattern, segments } from '@/lib/search'

test('ignores case, accents and apostrophe style', () => {
  expect(matches(searchPattern("baha'u'llah")!, "Bahá'u'lláh")).toBe(true)
  expect(matches(searchPattern('BAHÁ’U’LLÁH')!, "Bahá'u'lláh")).toBe(true)
  expect(matches(searchPattern('ô')!, 'Tompo ô')).toBe(true)
  expect(matches(searchPattern('(1) a.b')!, 'x (1) a.b')).toBe(true)
  expect(matches(searchPattern('a.b')!, 'axb')).toBe(false)
  expect(searchPattern('')).toBeNull()
})

test('accepts punctuation in queries', () => {
  for (const c of '-!"#%&,/:;<=>@_`~]^\\{}|') expect(matches(searchPattern(c)!, `a${c}b`)).toBe(true)
})

test('splits text around matches, within a range', () => {
  expect(segments('Ry Tompo ry', searchPattern('ry'))).toEqual([
    { text: 'Ry', match: true },
    { text: ' Tompo ', match: false },
    { text: 'ry', match: true },
  ])
  expect(segments('Ry Tompo', searchPattern('ry'), 1)).toEqual([
    { text: 'y', match: true },
    { text: ' Tompo', match: false },
  ])
})

test('quotes the words around the first match', () => {
  const text = `${'aaa '.repeat(20)}Tompo ${'b'.repeat(300)}`
  const excerpt = searchExcerpt(text, searchPattern('tompo')!)!
  expect(excerpt).toMatch(/^…aaa (aaa )+Tompo b+$/)
  expect(searchExcerpt('Ry\n\nTompo', searchPattern('tompo')!)).toBe('Ry Tompo')
  expect(searchExcerpt('Ry', searchPattern('tompo')!)).toBeNull()
})
