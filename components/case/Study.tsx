import type { ReactNode } from 'react'
import type { Project } from '@/lib/projects'
import { Gallery } from './Gallery'
import { Move } from './Move'

/** Everything about one project. Used on the landing page when a player is picked, and on the project's own page. */
export function Study({ project: p, inside = false }: { project: Project; inside?: boolean }) {
  const s = p.study
  const shots = p.cover ? [p.cover, ...s.shots] : s.shots
  const solo = /^(A solo|My |An )/.test(p.credit)
  // On the landing page the section title above is already an h3.
  const H = inside ? 'h4' : 'h2'
  const Small = inside ? 'h5' : 'h3'
  const Part = ({ title, className = '', children }: { title: string; className?: string; children: ReactNode }) => (
    <section className={className}>
      <H className="semi text-[1.375rem]">{title}</H>
      <div className="mt-3">{children}</div>
    </section>
  )

  return (
    <div className="turf">
      <div className="frame grid gap-x-10 gap-y-14 py-20 lg:grid-cols-12 lg:gap-y-20 lg:py-24">
        <div className="lg:col-span-7">
          <Part title="Overview"><p className="max-w-[44rem] text-lead text-white">{s.overview}</p></Part>
          <div className="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-2">
            <Part title="The problem"><p>{s.problem}</p></Part>
            <Part title={solo ? 'Why I built it' : 'Why we built it'}><p>{s.motivation}</p></Part>
          </div>
        </div>
        <div className="sheet lg:col-span-5">
          <Part title="What I did">
            <ul className="space-y-3 text-white">{p.contributions.map((c) => <li key={c}>{c}</li>)}</ul>
            <p className="mt-4 text-[0.9375rem]">{p.credit}</p>
          </Part>
          <Part title="Built with" className="mt-7 border-t border-line pt-6"><p>{p.stack.join(', ')}</p></Part>
        </div>

        {shots.length > 0 && <div className="lg:col-span-12"><Gallery shots={shots} name={p.name} compact={inside} /></div>}
        {s.terminal && (
          <figure className="min-w-0 lg:col-span-12">
            <pre tabIndex={0} role="region" aria-label={s.terminal.title} className="overflow-x-auto rounded-md border border-line bg-black p-6 font-mono text-sm leading-relaxed text-steel lg:p-10 lg:text-base">{s.terminal.text}</pre>
            <figcaption className="mt-3 text-[0.9375rem]">{s.terminal.title}. This is a command-line program, so its output is shown as text.</figcaption>
          </figure>
        )}

        <Part title="The solution" className="lg:col-span-5"><p className="text-white">{s.solution}</p></Part>
        <dl className="grid content-start gap-x-10 gap-y-7 sm:grid-cols-2 lg:col-span-7">
          {p.features.map((f) => <div key={f.title}><dt className="font-semibold text-white">{f.title}</dt><dd className="mt-1">{f.body}</dd></div>)}
        </dl>

        <Part title="How it works" className="lg:col-span-12">
          <p className="max-w-[46rem]">{s.architecture.text}</p>
          <Move steps={s.architecture.steps} />
        </Part>

        <Part title={s.challenges.length > 1 ? 'Challenges' : 'The hard part'} className="lg:col-span-7">
          <div className="space-y-7">{s.challenges.map((c) => <div key={c.title}><Small className="text-lg font-semibold text-white">{c.title}</Small><p className="mt-1 max-w-[44rem]">{c.body}</p></div>)}</div>
        </Part>
        <Part title="Results" className="sheet self-start lg:col-span-5"><ul className="space-y-3 text-white">{s.results.map((r) => <li key={r}>{r}</li>)}</ul></Part>
      </div>
    </div>
  )
}
