import { expect, test } from 'vitest'
import { loadCategories, parsePrayer } from '@/lib/dataset'

const categories = loadCategories()
const prayers = categories.flatMap((c) => c.prayers)

test('loads every category and prayer of the app', () => {
  expect(categories).toHaveLength(31)
  expect(new Set(prayers.map((p) => p.id)).size).toBe(prayers.length)
  expect(prayers.every((p) => p.paragraphs.length > 0 && p.wordCount > 0)).toBe(true)
})

test('keeps Malagasy accents intact', () => {
  expect(prayers[0]!.title).toBe('Ry Andriamanitro ô, ry Afoko sy Fahazavako! Ity manomboka…')
  expect(prayers[0]!.author).toBe("Bahá'u'lláh")
})

test('marks fully emphasised paragraphs as instructions', () => {
  const paragraph = (value: string, marks?: string[]) => ({
    type: 'paragraph',
    children: [{ type: 'span', value, marks }],
  })
  const prayer = parsePrayer({
    id: 'x-01',
    title: 'X',
    category: 'x',
    author: 'A',
    content: {
      schema: 'dast',
      document: { type: 'root', children: [paragraph('Mitsangana', ['emphasis']), paragraph('Ry Tompo ô')] },
    },
  })
  expect(prayer.instructions).toEqual([0])
  expect(prayer.wordCount).toBe(4)
})
