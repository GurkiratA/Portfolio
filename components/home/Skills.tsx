'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { Skill } from '@/lib/profile'
import { stage } from '@/lib/stage'

type Named = { slug: string; name: string; no: number }

/** Pick a skill to see where it was used. Pick a project to see what went into it. */
export function Skills({ groups, projects }: { groups: { group: string; items: Skill[] }[]; projects: Named[] }) {
  const all = groups.flatMap((g) => g.items)
  const [name, setName] = useState('TypeScript')
  const picked = all.find((s) => s.name === name)!
  const used = projects.filter((p) => picked.used.includes(p.slug))

  useEffect(() => {
    stage.used = picked.used
    stage.wake()
  }, [picked])

  return (
    <section id="skills" aria-labelledby="skills-title" className="scene scene-left">
      <span data-cue="team" data-cue-at="0" className="absolute top-[42svh] h-px w-px" />
      <span data-cue="team" data-cue-at="0" className="absolute bottom-[50svh] h-px w-px" />
      <div className="frame py-24 lg:py-28">
        <div className="max-lg:mb-[34svh]">
          <h2 id="skills-title" className="kit text-title"><span className="hoard">Skills, with receipts</span></h2>
          <p className="note mt-3 max-w-[32rem] text-lead">Choose a skill. The players who use it jump.</p>
        </div>
        <div className="mt-8 grid gap-x-10 gap-y-12 lg:grid-cols-12">
          <div className="panel lg:col-span-7">
            {groups.map((g) => (
              <div key={g.group} role="group" aria-label={g.group} className="grid gap-x-10 gap-y-3 border-t border-line py-6 md:grid-cols-4">
                <h3 className="semi pt-2 text-lg">{g.group}</h3>
                <ul className="-ml-3 flex flex-wrap md:col-span-3">
                  {g.items.map((s) => (
                    <li key={s.name}>
                      <button
                        type="button"
                        aria-pressed={s.name === name}
                        onClick={() => setName(s.name)}
                        className="pick min-h-11 rounded-[3px] px-3 text-left text-lg text-steel transition-colors hover:text-white aria-pressed:bg-white aria-pressed:text-midnight"
                      >
                        {s.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div aria-live="polite" className="receipt self-start rounded-md bg-navy p-7 max-lg:sticky max-lg:bottom-3 max-lg:border max-lg:border-line max-lg:p-5 lg:sticky lg:top-[62svh] lg:col-span-5 lg:mt-[25svh] lg:min-h-44 lg:bg-navy/90">
            <p className="semi text-xl text-white">{picked.name}</p>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 lg:mt-4">
              {used.map((p) => (
                <li key={p.slug}><Link href={`/work/${p.slug}/`} className="link">{p.name}</Link> <span className="tabular-nums">{p.no}</span></li>
              ))}
              {picked.note && <li>{picked.note}</li>}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
