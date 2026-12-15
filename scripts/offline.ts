// After a build, lists the files that public/sw.js keeps for offline use: each
// page, as HTML and as data for Next.js's own navigation (.txt), and what they
// load. Not the parts it prefetches (__next.*.txt): it does without.
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const out = join(import.meta.dirname, '../out')
const paths = readdirSync(out, { recursive: true, encoding: 'utf8' })
  .map((path) => path.replaceAll('\\', '/'))
  .filter((path) => /\.(html|txt|js|css|woff2|json|png|webmanifest)$/.test(path))
  .filter((path) => !/^(sw\.js|404\.html|_not-found|icons\/Icon-(512|maskable))|__next\./.test(path))
  .toSorted()

const hash = createHash('sha256')
for (const path of paths) hash.update(path).update(readFileSync(join(out, path)))
const addresses = paths.map((path) => `/${path.replace(/(^index)?\.html$/, '')}`)

const worker = join(out, 'sw.js')
const source = readFileSync(worker, 'utf8')
const filled = source
  .replace("const version = ''", `const version = '${hash.digest('hex').slice(0, 16)}'`)
  .replace('const files = []', `const files = ${JSON.stringify(addresses)}`)
if (filled === source || !addresses.includes('/')) throw new Error('Could not fill in out/sw.js')
writeFileSync(worker, filled)
console.log(`Offline: ${addresses.length} files`)
