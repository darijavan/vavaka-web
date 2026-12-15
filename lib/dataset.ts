import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Category, Prayer } from './prayers.ts'

// The prayers come from the app's repository, the `vavaka` submodule, so both
// share one source of truth. Read at build time only.
const dataDirectory = join(process.cwd(), 'vavaka/data')

type Span = { type: string; value: string; marks?: string[] }
type RawPrayer = {
  id: string
  title: string
  category: string
  author: string
  label?: string | null
  notes?: string | null
  dropCap?: boolean
  content: {
    schema: string
    document: { type: string; children: { type: string; children: Span[] }[] }
  }
}
type RawIndex = { categories: { category: string; name: string; prayers: { id: string }[] }[] }

const readJson = <T>(path: string): T => JSON.parse(readFileSync(join(dataDirectory, path), 'utf8'))

/** Fails the build on data the app would refuse too. */
function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(`Prayer data: ${message}`)
}

export function parsePrayer(raw: RawPrayer): Prayer {
  for (const key of ['id', 'title', 'category', 'author'] as const)
    check(typeof raw[key] === 'string' && raw[key], `"${key}" is missing in ${raw.id}`)
  const { schema, document } = raw.content
  check(schema === 'dast' && document.type === 'root', `unsupported content in ${raw.id}`)
  check(document.children.length > 0, `${raw.id} is empty`)

  const instructions: number[] = []
  const paragraphs = document.children.map((paragraph, index) => {
    check(paragraph.type === 'paragraph', `${raw.id} has a ${paragraph.type}`)
    check(paragraph.children.every((s) => s.type === 'span' && s.value), `bad span in ${raw.id}`)
    const text = paragraph.children.map((s) => s.value).join('')
    check(text, `paragraph ${index} of ${raw.id} is empty`)
    if (paragraph.children.every((s) => s.marks?.includes('emphasis'))) instructions.push(index)
    return text
  })

  return {
    id: raw.id,
    title: raw.title,
    category: raw.category,
    author: raw.author,
    label: raw.label ?? null,
    notes: raw.notes ?? null,
    paragraphs,
    instructions,
    dropCap: raw.dropCap ?? true,
    wordCount: paragraphs.join('\n\n').trim().split(/\s+/).length,
  }
}

let cached: Category[] | undefined

export function loadCategories(): Category[] {
  return (cached ??= readJson<RawIndex>('index.json').categories.map((entry, index) => {
    const path = `${String(index + 1).padStart(2, '0')}-${entry.category}/prayers.json`
    const prayers = readJson<RawPrayer[]>(path).map(parsePrayer)
    check(
      prayers.map((p) => p.id).join() === entry.prayers.map((p) => p.id).join(),
      `index.json does not match ${path}`,
    )
    check(prayers.every((p) => p.category === entry.category), `wrong category in ${path}`)
    return { slug: entry.category, name: entry.name, prayers }
  }))
}
