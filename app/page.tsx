import { AppBar, IconLink, PushLink } from '@/components/app-bar'
import { copy } from '@/lib/copy'
import { loadCategories } from '@/lib/dataset'

export default function HomePage() {
  return (
    <div className="page">
      <AppBar
        className="home-bar"
        leading={<IconLink icon="settings" label={copy.settings} href="/settings" />}
        actions={<IconLink icon="search" label={copy.searchPrayers} href="/search" />}
      >
        <h1 className="brand">
          <img src="/logo.png" alt="" width="28" height="28" />
          Vavaka
        </h1>
      </AppBar>
      <ul className="list category-list">
        {loadCategories().map((category) => (
          <li key={category.slug}>
            <PushLink href={`/categories/${category.slug}`} className="category-row ink">
              <span>{category.name}</span>
              <span className="count">{category.prayers.length}</span>
            </PushLink>
          </li>
        ))}
      </ul>
    </div>
  )
}
