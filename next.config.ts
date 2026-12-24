import type { NextConfig } from 'next'

// Every page is static. On Vercel the site also gets one small function, the
// visitor count in app/api/visits/route.server.ts. Anywhere else the build is a
// plain folder of files in out/, without that function or the count in the footer.
// NEXT_PUBLIC_BASE_PATH is only needed when the site is served from a sub-path,
// e.g. "/Portfolio" on GitHub Pages.
const vercel = !!process.env.VERCEL

const config: NextConfig = {
  ...(vercel ? { pageExtensions: ['tsx', 'ts', 'server.ts'] } : { output: 'export' }),
  env: { NEXT_PUBLIC_VISITS: vercel ? 'on' : '' },
  trailingSlash: true,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  images: { unoptimized: true },
  transpilePackages: ['three'],
}

export default config
