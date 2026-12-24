import type { NextConfig } from 'next'

// Every page is static. On Vercel the site also gets two small functions, the
// visitor count and the contact form, in app/api. Anywhere else the build is a
// plain folder of files in out/, without the count, and the form opens the visitor's email app.
// NEXT_PUBLIC_BASE_PATH is only needed when the site is served from a sub-path,
// e.g. "/Portfolio" on GitHub Pages.
const vercel = !!process.env.VERCEL

const config: NextConfig = {
  ...(vercel
    ? {
        pageExtensions: ['tsx', 'ts', 'server.ts'],
        // Pictures are kept for an hour, then shown at once while a newer copy is looked for. Vercel's default asks about every one on every visit.
        headers: async () => [{ source: '/images/:path*', headers: [{ key: 'cache-control', value: 'public, max-age=3600, stale-while-revalidate=86400' }] }],
      }
    : { output: 'export' }),
  env: { NEXT_PUBLIC_API: vercel ? 'on' : '' },
  trailingSlash: true,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  images: { unoptimized: true },
  transpilePackages: ['three'],
}

export default config
