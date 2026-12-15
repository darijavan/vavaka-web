import type { NextConfig } from 'next'
import pkg from './package.json' with { type: 'json' }

const config: NextConfig = {
  // A static site: every page is an HTML file that any host can serve.
  output: 'export',
  env: { APP_VERSION: pkg.version },
}

export default config
