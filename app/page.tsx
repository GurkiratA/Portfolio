import { About } from '@/components/home/About'
import { Contact } from '@/components/home/Contact'
import { Feature } from '@/components/home/Feature'
import { Hero } from '@/components/home/Hero'
import { Lineup } from '@/components/home/Lineup'
import { More } from '@/components/home/More'
import { Recognition } from '@/components/home/Recognition'
import { Skills } from '@/components/home/Skills'
import { Timeline } from '@/components/home/Timeline'
import { skills } from '@/lib/profile'
import { archive, featured, more, projects } from '@/lib/projects'

export default function Home() {
  return (
    <main id="main" tabIndex={-1} className="relative z-10 outline-none">
      <Hero projects={projects.length} />
      <Lineup players={projects.map(({ slug, name, shirt }) => ({ slug, name, ...shirt, href: featured.some((f) => f.slug === slug) ? `#${slug}` : `/work/${slug}/` }))} />
      {featured.map((p) => <Feature key={p.slug} project={p} />)}
      <More projects={more} small={archive} />
      <About />
      <Timeline />
      <Skills groups={skills} projects={projects.map(({ slug, name }) => ({ slug, name }))} />
      <Recognition />
      <span data-cue="quiet" data-cue-at="0" className="block h-px" />
      <Contact />
    </main>
  )
}
