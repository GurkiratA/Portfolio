import { About } from '@/components/home/About'
import { Contact } from '@/components/home/Contact'
import { Hero } from '@/components/home/Hero'
import { Recognition } from '@/components/home/Recognition'
import { Skills } from '@/components/home/Skills'
import { Timeline } from '@/components/home/Timeline'
import { Work } from '@/components/home/Work'
import { skills } from '@/lib/profile'
import { projects } from '@/lib/projects'
import { site } from '@/lib/site'

/** The name search engines show above the address. Google reads it from the home page only. */
const website = { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: `${site.url.replace(/\/$/, '')}/` }

export default function Home() {
  return (
    <main id="main" tabIndex={-1} className="relative z-10 outline-none">
      <Hero projects={projects.length} />
      <Work />
      <About />
      <Timeline />
      <Skills groups={skills} projects={projects.map(({ slug, name, shirt }) => ({ slug, name, no: shirt.no }))} />
      <Recognition />
      <span data-cue="quiet" data-cue-at="0" className="relative -mt-px block h-px" />
      <Contact />
      {site.url && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(website) }} />}
    </main>
  )
}
