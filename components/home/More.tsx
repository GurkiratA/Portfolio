import Link from 'next/link'
import type { archive, Project } from '@/lib/projects'
import { Outbound } from '../ui/Outbound'
import { Picture } from '../ui/Picture'

export function More({ projects, small }: { projects: Project[]; small: typeof archive }) {
  const [lead, ...rest] = projects
  return (
    <section data-cue="quiet" data-cue-at="0" aria-labelledby="more-title" className="ground">
      <div className="frame py-24 lg:py-32">
        <h2 id="more-title" className="kit text-title">More projects</h2>
        {lead && (
          <article className="mt-14 grid gap-8 lg:grid-cols-12 lg:gap-10">
            <Link href={`/work/${lead.slug}/`} aria-label={`${lead.name} project page`} className="block aspect-[16/10] overflow-hidden rounded-md border border-line hover:border-steel lg:col-span-7">
              {lead.cover && <Picture shot={lead.cover} sizes="(min-width: 1024px) 55vw, 92vw" className="h-full w-full object-cover object-top" />}
            </Link>
            <div className="lg:col-span-5 lg:self-end">
              <Row p={lead} />
            </div>
          </article>
        )}
        <div className="mt-20 grid gap-x-10 gap-y-16 lg:grid-cols-2">
          {rest.map((p) => (
            <article key={p.slug} className="min-w-0">
              {p.study.terminal && (
                <Link href={`/work/${p.slug}/`} aria-label={`${p.name} project page`} className="block aspect-[16/10] overflow-hidden rounded-md border border-line bg-black p-5 hover:border-steel">
                  <pre aria-hidden="true" className="font-mono text-[clamp(0.625rem,1.05vw,0.875rem)] leading-relaxed text-steel">{p.study.terminal.text}</pre>
                </Link>
              )}
              <div className="mt-6"><Row p={p} /></div>
            </article>
          ))}
        </div>
        <ul className="mt-20 border-t border-line">
          {small.map((s) => (
            <li key={s.name} className="grid gap-x-10 gap-y-2 border-b border-line py-6 lg:grid-cols-12">
              <h3 className="semi text-xl lg:col-span-3">{s.name}</h3>
              <p className="lg:col-span-7">{s.summary}</p>
              <p className="lg:col-span-2 lg:text-right"><Outbound href={s.href}>Code<span className="sr-only"> for {s.name}</span></Outbound></p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Row({ p }: { p: Project }) {
  return (
    <>
      <h3 className="kit flex items-center gap-4 text-head"><span aria-hidden="true" className="shirt">{p.shirt.no}</span>{p.name}</h3>
      <p className="mt-3 text-white">{p.summary}</p>
      <p className="mt-3 text-[0.9375rem]">{p.credit}</p>
      <p className="mt-3 text-[0.9375rem]">Built with {p.stack.join(', ')}.</p>
      <p className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
        <Link href={`/work/${p.slug}/`} className="link">View Project<span className="sr-only">: {p.name}</span></Link>
        {p.links.map((l) => <Outbound key={l.href} href={l.href}>{l.label}</Outbound>)}
      </p>
    </>
  )
}
