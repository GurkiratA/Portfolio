import type { MetadataRoute } from 'next'
import { projects } from '@/lib/projects'
import { site } from '@/lib/site'

export const dynamic = 'force-static'

/** Needs NEXT_PUBLIC_SITE_URL to be useful; without it there is nothing to list. */
export default function sitemap(): MetadataRoute.Sitemap {
  if (!site.url) return []
  return ['/', ...projects.map((p) => `/work/${p.slug}/`), '/privacy/'].map((path) => ({ url: site.url.replace(/\/$/, '') + path }))
}
