import { About } from '@/components/home/About'
import { Contact } from '@/components/home/Contact'
import { Hero } from '@/components/home/Hero'
import { Recognition } from '@/components/home/Recognition'
import { Timeline } from '@/components/home/Timeline'
import { Work } from '@/components/home/Work'
import { site } from '@/lib/site'

/** The name search engines show above the address. Google reads it from the home page only. */
const website = { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: `${site.url.replace(/\/$/, '')}/` }

export default function Home() {
  return (
    <main id="main" tabIndex={-1} className="relative z-10 outline-none">
      <Hero />
      <Work />
      <Timeline />
      <Recognition />
      <About />
      <Contact />
      {site.url && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(website) }} />}
    </main>
  )
}
