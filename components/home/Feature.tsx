import Link from 'next/link'
import type { Project } from '@/lib/projects'
import { Outbound } from '../ui/Outbound'
import { fit, Picture } from '../ui/Picture'
import { Tilt } from '../ui/Tilt'

export function Feature({ project: p }: { project: Project }) {
  return (
    <article id={p.slug} aria-labelledby={`${p.slug}-name`} className="relative scroll-mt-0">
      <div data-cue={p.slug} data-cue-at="0.4" className="flex min-h-svh flex-col justify-end lg:justify-center">
        <div aria-hidden="true" className="profile-shade" />
        <div className="frame relative flex flex-col gap-10 pt-[46svh] pb-16 lg:grid lg:grid-cols-12 lg:items-center lg:py-28">
          {p.cover && (
            <figure className="rise lg:order-2 lg:col-span-5 lg:col-start-8">
              <Tilt><Link href={`/work/${p.slug}/`} aria-label={`${p.name} case study`} className="block aspect-[16/10] overflow-hidden rounded-md border border-line bg-black shadow-[0_2.5rem_5rem_rgb(1_3_10/0.7)] transition-colors hover:border-steel">
                <Picture shot={p.cover} sizes="(min-width: 1024px) 46vw, 92vw" className={`h-full w-full ${fit(p.cover)}`} />
              </Link></Tilt>
              <figcaption className="relative mt-3 text-[0.9375rem]">{p.cover.caption}</figcaption>
            </figure>
          )}
          <div className="lg:order-1 lg:col-span-5 xl:col-span-5">
            <div className="flex items-end gap-5 lg:gap-7">
              <span aria-hidden="true" className="number">{p.shirt.no}</span>
              <div className="min-w-0 pb-1">
                <p className="text-lg text-white">{p.shirt.does}</p>
                <h3 id={`${p.slug}-name`} className="kit text-display" translate="no">{p.name}</h3>
              </div>
            </div>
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
      <div data-cue={`${p.slug}-out`} data-cue-at="0.3" className="shade relative">
        <div className="frame pb-28 lg:pb-44">
          <div className="grid pt-8 lg:pt-20 gap-x-10 gap-y-12 lg:grid-cols-12">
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
