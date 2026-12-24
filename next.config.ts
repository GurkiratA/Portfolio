import type { NextConfig } from 'next'

// Every page is static. On Vercel the site also gets two small functions, the
// visitor count and the contact form, in app/api. Anywhere else the build is a
// plain folder of files in out/, without the count, and the form opens the visitor's email app.
// NEXT_PUBLIC_BASE_PATH is only needed when the site is served from a sub-path,
// e.g. "/Portfolio" on GitHub Pages.
const vercel = !!process.env.VERCEL

const config: NextConfig = {
  ...(vercel ? { pageExtensions: ['tsx', 'ts', 'server.ts'] } : { output: 'export' }),
  env: { NEXT_PUBLIC_API: vercel ? 'on' : '' },
  trailingSlash: true,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  images: { unoptimized: true },
  transpilePackages: ['three'],
}

export default config
