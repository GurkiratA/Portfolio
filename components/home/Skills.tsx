'use client'

import Link from 'next/link'
import { useState } from 'react'
import { skills } from '@/lib/profile'
import { projects } from '@/lib/projects'
import { MiniKit, MiniKits } from './Kit'

const named = (slug: string) => projects.find((p) => p.slug === slug)!.name

/** A team sheet. The small shirts beside a skill are the projects it was used in, and the row on top says whose is whose. */
export function Skills() {
  /** The project pointed at in that row. The other shirts fade. */
  const [only, setOnly] = useState<string>()
  return (
    <section id="skills" aria-labelledby="skills-title" className="mt-20 lg:mt-24">
      <MiniKits />
      <h2 id="skills-title" className="kit text-title">Skills</h2>
      <p className="mt-2 text-lead">The little shirts are the projects I used each one in.</p>
      <ul className="whose" aria-label="Projects">
        {projects.map((p) => (
          <li key={p.slug}>
            <Link href={`/work/${p.slug}/`} onPointerEnter={() => setOnly(p.slug)} onPointerLeave={() => setOnly(undefined)} onFocus={() => setOnly(p.slug)} onBlur={() => setOnly(undefined)}>
              <MiniKit slug={p.slug} />
              <span translate="no">{p.name}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="sheet paper">
        {skills.map((g) => (
          <section key={g.group} aria-labelledby={`skills-${g.id}`}>
            <h3 id={`skills-${g.id}`}>{g.group}</h3>
            <ul>
              {g.items.toSorted((a, b) => b.used.length - a.used.length).map((s) => (
                <li key={s.name} data-out={(only && !s.used.includes(only)) || undefined}>
                  <span className="sheet-name">{s.name}{s.note && <small>{s.note}</small>}</span>
                  {s.used.length > 0 && (
                    <span className="sheet-kits">
                      <span className="sr-only">, used in {s.used.map(named).join(', ')}</span>
                      {projects.filter((p) => s.used.includes(p.slug)).map((p) => <MiniKit key={p.slug} slug={p.slug} out={!!only && only !== p.slug} />)}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  )
}
