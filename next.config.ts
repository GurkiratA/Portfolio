import type { NextConfig } from 'next'

// The site is fully static. NEXT_PUBLIC_BASE_PATH is only needed when it is
// served from a sub-path, e.g. "/Portfolio" on GitHub Pages.
const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  images: { unoptimized: true },
  transpilePackages: ['three'],
}

export default config
