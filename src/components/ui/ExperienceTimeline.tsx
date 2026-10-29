'use client'

import { useRef } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'
import { Briefcase, GraduationCap, HeartHandshake, Trophy } from 'lucide-react'
import { timeline, type TimelineEntry } from '@/content/portfolioData'
import SectionHeading from './SectionHeading'

const KIND = {
  hackathon: { icon: Trophy, label: 'hackathon', color: 'text-amber-200', ring: 'border-amber-300/40 bg-amber-300/10' },
  education: { icon: GraduationCap, label: 'education', color: 'text-cyan-glow', ring: 'border-cyan-glow/40 bg-cyan-glow/10' },
  work: { icon: Briefcase, label: 'work', color: 'text-violet-soft', ring: 'border-violet-soft/40 bg-violet-glow/15' },
  community: { icon: HeartHandshake, label: 'community', color: 'text-code-green', ring: 'border-code-green/40 bg-code-green/10' },
} satisfies Record<TimelineEntry['kind'], unknown>

export default function ExperienceTimeline() {
  const listRef = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 75%', 'end 60%'] })
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  return (
    <section id="experience" className="relative overflow-x-clip px-4 py-24 sm:px-6 md:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeading index="03" command="experience git log --oneline" title="The commit history." lead="Hackathons, school, work and community — newest first." />

        <ol ref={listRef} className="relative ml-1 md:ml-0">
          {/* Track and the gradient that fills it as you scroll. */}
          <div aria-hidden="true" className="absolute bottom-2 left-[19px] top-2 w-px bg-white/10 md:left-1/2" />
          <motion.div aria-hidden="true" style={{ scaleY: fill }} className="absolute bottom-2 left-[19px] top-2 w-px origin-top bg-gradient-to-b from-cyan-glow via-violet-soft to-code-green md:left-1/2" />

          {timeline.map((entry, i) => {
            const kind = KIND[entry.kind]
            const Icon = kind.icon
            const right = i % 2 === 1
            return (
              <li key={`${entry.title}-${i}`} className="relative grid grid-cols-[40px_1fr] gap-4 pb-10 last:pb-0 md:grid-cols-[1fr_40px_1fr] md:gap-8">
                <motion.div
                  initial={{ opacity: 0, x: right ? 30 : -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className={`col-start-2 row-start-1 ${right ? 'md:col-start-3' : 'md:col-start-1 md:text-right'}`}
                >
                  <div className="glass glow-border rounded-2xl p-5 text-left transition-transform duration-300 hover:-translate-y-0.5">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs">
                      <span className="text-ink-dim">{entry.period}</span>
                      <span className={kind.color}>#{kind.label}</span>
                    </div>
                    <h3 className="mt-2 text-lg font-semibold text-white">{entry.title}</h3>
                    <p className="text-sm text-ink-muted">{entry.org}</p>
                    <ul className="mt-3 space-y-1.5">
                      {entry.points.map((pt) => (
                        <li key={pt} className="flex gap-2 text-sm leading-relaxed text-ink-muted">
                          <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-ink-dim" />
                          {pt}
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>

                <div className="col-start-1 row-start-1 flex justify-center pt-4 md:col-start-2">
                  <motion.span
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true, margin: '-60px' }}
                    transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                    className="relative z-10 block rounded-full bg-obsidian"
                  >
                    <span className={`grid h-10 w-10 place-items-center rounded-full border ${kind.ring} ${kind.color}`}>
                      <Icon size={17} />
                    </span>
                  </motion.span>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
