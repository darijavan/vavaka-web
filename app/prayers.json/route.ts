import { loadCategories } from '@/lib/dataset'

export const dynamic = 'force-static'

/** Every prayer, for search, bookmarks and the split view (lib/dataset-client.ts). */
export const GET = () => Response.json(loadCategories())
