import type { ReactNode } from 'react'
import type { Project } from '@/lib/projects'
import { Gallery } from './Gallery'
import { Move } from './Move'

function Part({ title, className = '', children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <section className={className}>
      <h2 className="semi text-head">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  )
}

/** Everything about one project, on a sheet of its own. */
export function Study({ project: p }: { project: Project }) {
  const s = p.study
  return (
    <div className="paper rounded-[2rem]">
      <div className="frame grid gap-x-16 gap-y-14 py-16 lg:grid-cols-12 lg:gap-y-20 lg:py-24">
        <Part title="What it is" className="lg:col-span-7"><p className="text-lead text-ink">{s.overview}</p></Part>
        <Part title="What I did" className="lg:col-span-5">
          <ul className="list-disc space-y-2 pl-5 text-ink marker:text-accent">{p.contributions.map((c) => <li key={c}>{c}</li>)}</ul>
          <p className="mt-4">{p.credit}</p>
        </Part>
        <Part title="The problem" className="lg:col-span-6"><p>{s.problem}</p></Part>
        <Part title={/on my own|^My |^An |^I /.test(p.credit) ? 'Why I made it' : 'Why we made it'} className="lg:col-span-6"><p>{s.motivation}</p></Part>

        {s.shots.length > 0 && <div className="lg:col-span-12"><Gallery shots={s.shots} name={p.name} /></div>}
        {s.terminal && (
          <figure className="min-w-0 lg:col-span-12">
            <pre tabIndex={0} role="region" aria-label={s.terminal.title} className="overflow-x-auto rounded-xl bg-[#0a0c0b] p-6 font-mono text-sm leading-relaxed text-[#cfe3d6] lg:p-10 lg:text-base">{s.terminal.text}</pre>
            <figcaption className="mt-3 text-[0.9375rem]">{s.terminal.title}. It runs in a terminal, so this is its real output as text.</figcaption>
          </figure>
        )}

        <Part title="What it does" className="lg:col-span-12">
          <p className="max-w-[46rem] text-ink">{s.solution}</p>
          <dl className="mt-8 grid gap-x-12 gap-y-7 sm:grid-cols-2">
            {p.features.map((f) => <div key={f.title}><dt className="font-semibold text-ink">{f.title}</dt><dd className="mt-1">{f.body}</dd></div>)}
          </dl>
        </Part>
        <Part title="How it works" className="lg:col-span-12">
          <p className="max-w-[46rem]">{s.architecture.text}</p>
          <Move steps={s.architecture.steps} />
          <p className="mt-6"><span className="font-semibold text-ink">Built with:</span> {p.stack.join(', ')}</p>
        </Part>
        <Part title={s.challenges.length > 1 ? 'What was hard' : 'The hard part'} className="lg:col-span-7">
          <div className="space-y-6">{s.challenges.map((c) => <div key={c.title}><h3 className="font-semibold text-ink">{c.title}</h3><p className="mt-1">{c.body}</p></div>)}</div>
        </Part>
        <Part title="How it turned out" className="lg:col-span-5"><ul className="list-disc space-y-3 pl-5 text-ink marker:text-accent">{s.results.map((r) => <li key={r}>{r}</li>)}</ul></Part>
      </div>
    </div>
  )
}
