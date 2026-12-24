import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Gallery } from '@/components/case/Gallery'
import { Move } from '@/components/case/Move'
import { Outbound } from '@/components/ui/Outbound'
import { projects } from '@/lib/projects'
import { asset } from '@/lib/site'
import { cues } from '@/lib/stage'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const project = projects.find((x) => x.slug === slug)
  if (!project) return {}
  return {
    title: project.name,
    description: project.summary,
    openGraph: {
      title: `${project.name} by Gurkirat Singh Ater`,
      description: project.summary,
      images: project.cover ? [{ url: asset(project.cover.src), width: project.cover.width, height: project.cover.height, alt: project.cover.alt }] : [asset('/images/og.jpg')],
    },
  }
}

export default async function Work({ params }: Props) {
  const { slug } = await params
  const index = projects.findIndex((x) => x.slug === slug)
  const p = projects[index]
  if (!p) notFound()
  const next = projects[(index + 1) % projects.length]!
  const s = p.study
  const live = `${p.slug}-out` in cues
  const shots = p.cover ? [p.cover, ...s.shots] : s.shots

  return (
    <main id="main" tabIndex={-1} className="relative z-10 outline-none">
      <header data-cue={live ? `${p.slug}-page` : 'quiet'} className={`relative flex flex-col ${live ? 'min-h-[88svh] justify-end pt-[46svh] pb-16 lg:justify-center lg:pt-32' : 'pt-36 pb-16'}`}>
        {live && <div aria-hidden="true" className="profile-shade" />}
        <div className="frame relative"><div className={live ? 'max-w-[40rem]' : 'max-w-[52rem]'}>
          <div className="flex items-end gap-5 lg:gap-7">
            <span aria-hidden="true" className="number">{p.shirt.no}</span>
            <h1 className="kit min-w-0 pb-1 text-display" translate="no">{p.name}</h1>
          </div>
          <p className="mt-5 text-lead text-white">{p.summary}</p>
          {p.award && <p className="mt-5 border-l-2 border-electric pl-4">{p.award}</p>}
          <p className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            {p.links.map((l, i) => <Outbound key={l.href} href={l.href} className={i === 0 ? 'btn btn-main' : 'link'}>{l.label}</Outbound>)}
          </p>
        </div></div>
      </header>

      <div data-cue={live ? `${p.slug}-out` : 'quiet'} data-cue-at="0" className="shade relative">
        {shots.length > 0 && <div className="frame"><Gallery shots={shots} name={p.name} /></div>}
        {s.terminal && (
          <figure className="frame">
            <pre tabIndex={0} role="region" aria-label={s.terminal.title} className="overflow-x-auto rounded-md border border-line bg-black p-6 font-mono text-sm leading-relaxed text-steel lg:p-10 lg:text-base">{s.terminal.text}</pre>
            <figcaption className="mt-3 text-[0.9375rem]">{s.terminal.title}. This is a command-line program, so its output is shown as text.</figcaption>
          </figure>
        )}

        <div className="frame py-20 lg:py-28">
          <Block title="Overview"><p className="text-lead text-white">{s.overview}</p></Block>
          <Block title="The problem"><p>{s.problem}</p></Block>
          <Block title="Why we built it" solo={p.credit.startsWith('A solo') || p.credit.startsWith('My ') || p.credit.startsWith('An ')}><p>{s.motivation}</p></Block>
          <Block title="The solution"><p>{s.solution}</p></Block>
          <Block title="What I did">
            <ul className="space-y-3 text-white">{p.contributions.map((c) => <li key={c}>{c}</li>)}</ul>
            <p className="mt-5">{p.credit}</p>
          </Block>
          <Block title="Important features">
            <dl className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
              {p.features.map((f) => <div key={f.title}><dt className="font-semibold text-white">{f.title}</dt><dd className="mt-1">{f.body}</dd></div>)}
            </dl>
          </Block>
          <Block title="Architecture">
            <p>{s.architecture.text}</p>
            <Move steps={s.architecture.steps} />
          </Block>
          <Block title={s.challenges.length > 1 ? 'Challenges' : 'The hard part'}>
            <div className="space-y-8">{s.challenges.map((c) => <div key={c.title}><h3 className="semi text-xl">{c.title}</h3><p className="mt-2">{c.body}</p></div>)}</div>
          </Block>
          <Block title="Results"><ul className="space-y-3 text-white">{s.results.map((r) => <li key={r}>{r}</li>)}</ul></Block>
          <Block title="Built with"><p>{p.stack.join(', ')}</p></Block>
        </div>

        <nav aria-label="More projects" className="border-t border-line">
          <div className="frame flex flex-wrap items-baseline justify-between gap-x-10 gap-y-6 py-16">
            <Link href={`/work/${next.slug}/`} className="group">
              <span className="block">Next project, number {next.shirt.no}</span>
              <span className="kit mt-1 block text-title text-white transition-colors group-hover:text-electric">{next.name}</span>
            </Link>
            <Link href="/#work" className="link">All projects</Link>
          </div>
        </nav>
      </div>
    </main>
  )
}

function Block({ title, solo, children }: { title: string; solo?: boolean; children: React.ReactNode }) {
  return (
    <section className="grid gap-x-10 gap-y-4 border-t border-line py-10 lg:grid-cols-12 lg:py-14">
      <h2 className="semi text-head lg:col-span-4">{solo ? 'Why I built it' : title}</h2>
      <div className="max-w-[46rem] lg:col-span-8">{children}</div>
    </section>
  )
}
