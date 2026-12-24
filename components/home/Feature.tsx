import Link from 'next/link'
import type { Project } from '@/lib/projects'
import { Outbound } from '../ui/Outbound'
import { fit, Picture } from '../ui/Picture'

export function Feature({ project: p }: { project: Project }) {
  const part = p.part!
  return (
    <article id={p.slug} aria-labelledby={`${p.slug}-name`} className="relative scroll-mt-0">
      <div data-cue={part.id} className="flex min-h-svh flex-col justify-end lg:justify-center">
        <div className="frame pt-[48svh] pb-16 lg:grid lg:grid-cols-12 lg:py-28">
          <div className="lg:col-span-6 xl:col-span-5">
            <h3 id={`${p.slug}-name`} className="wide text-display" translate="no">{p.name}</h3>
            <p className="mt-5 max-w-[32rem] text-lead text-white">{p.summary}</p>
            {p.award && <p className="mt-5 max-w-[32rem] border-l-2 border-electric pl-4">{p.award}</p>}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link href={`/work/${p.slug}/`} className="btn btn-main">
                View Project<span className="sr-only">: {p.name}</span>
              </Link>
              {p.links.map((l) => (
                <Outbound key={l.href} href={l.href}>{l.label}</Outbound>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div data-cue={`${part.id}-out`} data-cue-at="0.3" className="shade relative">
        <div className="frame pb-28 lg:pb-44">
          {p.cover && (
            <figure>
              <Link href={`/work/${p.slug}/`} aria-label={`${p.name} case study`} className="block aspect-[16/10] overflow-hidden rounded-md border border-line bg-black transition-colors hover:border-steel">
                <Picture shot={p.cover} sizes="(min-width: 1408px) 1280px, 92vw" className={`h-full w-full ${fit(p.cover)}`} />
              </Link>
              <figcaption className="mt-3 text-[0.9375rem]">{p.cover.caption}</figcaption>
            </figure>
          )}
          <div className="mt-14 grid gap-x-10 gap-y-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h4 className="semi text-xl">What I did</h4>
              <ul className="mt-4 space-y-3 text-white">
                {p.contributions.map((c) => <li key={c}>{c}</li>)}
              </ul>
              <p className="mt-5 text-[0.9375rem]">{p.credit}</p>
            </div>
            <div className="lg:col-span-4">
              <h4 className="semi text-xl">Key features</h4>
              <dl className="mt-4 space-y-4">
                {p.features.map((f) => (
                  <div key={f.title}>
                    <dt className="font-semibold text-white">{f.title}</dt>
                    <dd>{f.body}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="lg:col-span-3">
              <h4 className="semi text-xl">Built with</h4>
              <ul className="mt-4 columns-2 gap-6 lg:columns-1">
                {p.stack.map((s) => <li key={s} className="py-0.5">{s}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}
