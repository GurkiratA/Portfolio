'use client'

import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Award, BadgeCheck, Brain, Cpu, Globe, Medal, Wrench } from 'lucide-react'
import { awards, certifications, projects, skillFilters, skills, type SkillCategory } from '@/content/portfolioData'
import { openProject } from '@/lib/events'
import SectionHeading from './SectionHeading'

const CATEGORY = {
  ai: { icon: Brain, label: 'AI / ML', hex: '#00f3ff', text: 'text-cyan-glow', chip: 'border-cyan-glow/30 bg-cyan-glow/[0.07] hover:bg-cyan-glow/15 hover:shadow-glow-cyan', on: 'border-cyan-glow bg-cyan-glow/20 shadow-glow-cyan' },
  languages: { icon: Cpu, label: 'Systems & Languages', hex: '#00ff66', text: 'text-code-green', chip: 'border-code-green/30 bg-code-green/[0.06] hover:bg-code-green/15 hover:shadow-glow-green', on: 'border-code-green bg-code-green/20 shadow-glow-green' },
  web: { icon: Globe, label: 'Web & Cloud', hex: '#9d5cff', text: 'text-violet-soft', chip: 'border-violet-soft/30 bg-violet-glow/10 hover:bg-violet-glow/20 hover:shadow-glow-violet', on: 'border-violet-soft bg-violet-glow/25 shadow-glow-violet' },
  tools: { icon: Wrench, label: 'Tools', hex: '#7cc4ff', text: 'text-sky-300', chip: 'border-sky-300/30 bg-sky-300/[0.06] hover:bg-sky-300/15', on: 'border-sky-300 bg-sky-300/20' },
} satisfies Record<SkillCategory, unknown>

const projectTitle = (slug: string) => projects.find((p) => p.slug === slug)?.title ?? slug

export default function SkillsGrid() {
  const [filter, setFilter] = useState<'all' | SkillCategory>('all')
  const [selected, setSelected] = useState<string | null>(null)

  const visible = useMemo(() => (filter === 'all' ? skills : skills.filter((s) => s.category === filter)), [filter])
  const selectedSkill = skills.find((s) => s.name === selected)

  // Share of featured projects that put each category to work — a real
  // measure rather than a self-rated percentage.
  const coverage = useMemo(
    () =>
      (Object.keys(CATEGORY) as SkillCategory[]).map((cat) => {
        const used = new Set(skills.filter((s) => s.category === cat).flatMap((s) => s.usedIn ?? []))
        return { cat, skills: skills.filter((s) => s.category === cat).length, projects: used.size, pct: Math.round((used.size / projects.length) * 100) }
      }),
    [],
  )

  return (
    <section id="skills" className="relative px-4 py-24 sm:px-6 md:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          index="04"
          command="skills pip list --verbose"
          title="Skills & certifications."
          lead="Filter by category, then pick a skill to see which projects it powers."
        />

        {/* Category coverage */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {coverage.map(({ cat, skills: n, projects: used, pct }, i) => {
            const c = CATEGORY[cat]
            const Icon = c.icon
            const active = filter === cat
            return (
              <motion.button
                key={cat}
                type="button"
                onClick={() => setFilter(active ? 'all' : cat)}
                aria-pressed={active}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07, duration: 0.5 }}
                style={{ ['--glow' as string]: c.hex }}
                className={`glass glow-border rounded-xl p-4 text-left transition ${active ? 'ring-1 ring-white/20' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <Icon size={18} className={c.text} />
                  <span className="font-mono text-xs text-ink-dim">{n} skills</span>
                </div>
                <p className="mt-3 text-sm font-medium leading-tight text-white">{c.label}</p>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${pct}%` }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 + i * 0.1, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full"
                    style={{ background: `linear-gradient(90deg, ${c.hex}55, ${c.hex})`, boxShadow: `0 0 10px ${c.hex}` }}
                  />
                </div>
                <p className="mt-2 font-mono text-[11px] text-ink-dim">
                  in {used}/{projects.length} projects
                </p>
              </motion.button>
            )
          })}
        </div>

        {/* Filter tabs */}
        <div role="tablist" aria-label="Filter skills" className="mt-10 flex flex-wrap gap-2">
          {skillFilters.map((f) => {
            const on = filter === f.id
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="skill-grid"
                onClick={() => setFilter(f.id)}
                className={`relative isolate rounded-lg px-3.5 py-1.5 font-mono text-xs transition-colors sm:text-sm ${on ? 'text-white' : 'text-ink-muted hover:text-white'}`}
              >
                {on && <motion.span layoutId="skill-filter" className="absolute inset-0 -z-10 rounded-lg border border-white/20 bg-white/[0.08]" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
                {f.label}
              </button>
            )
          })}
        </div>

        <motion.ul id="skill-grid" role="tabpanel" layout className="mt-5 flex flex-wrap gap-2.5">
          <AnimatePresence mode="popLayout">
            {visible.map((s, i) => {
              const c = CATEGORY[s.category]
              const on = selected === s.name
              return (
                <motion.li
                  key={s.name}
                  layout
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.15 } }}
                  transition={{ duration: 0.3, delay: i * 0.015 }}
                >
                  <button
                    type="button"
                    onClick={() => setSelected(on ? null : s.name)}
                    aria-pressed={on}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 font-mono text-[13px] text-ink transition-all duration-200 hover:-translate-y-0.5 ${on ? c.on : c.chip}`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.hex, boxShadow: `0 0 8px ${c.hex}` }} />
                    {s.name}
                    {s.usedIn && <span className="text-[10px] text-ink-dim">×{s.usedIn.length}</span>}
                  </button>
                </motion.li>
              )
            })}
          </AnimatePresence>
        </motion.ul>

        <div aria-live="polite" className="min-h-[72px]">
          <AnimatePresence mode="wait">
            {selectedSkill && (
              <motion.div
                key={selectedSkill.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="glass mt-5 rounded-xl px-4 py-3 font-mono text-sm"
              >
                <span className={CATEGORY[selectedSkill.category].text}>{selectedSkill.name}</span>
                <span className="text-ink-dim"> → </span>
                {selectedSkill.usedIn?.length ? (
                  <span className="inline-flex flex-wrap gap-x-3 gap-y-1">
                    {selectedSkill.usedIn.map((slug) => (
                      <button key={slug} type="button" onClick={() => openProject(slug)} className="text-ink underline decoration-white/20 underline-offset-4 transition hover:text-cyan-glow hover:decoration-cyan-glow">
                        {projectTitle(slug)}
                      </button>
                    ))}
                  </span>
                ) : (
                  <span className="text-ink-muted">coursework & self-study</span>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Certifications */}
        <h3 className="mt-14 flex items-center gap-2 font-mono text-sm text-ink-muted">
          <BadgeCheck size={16} className="text-code-green" /> certifications <span className="text-ink-dim">({certifications.length})</span>
        </h3>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {certifications.map((cert, i) => {
            const hex = cert.track === 'ai' ? '#00f3ff' : '#00ff66'
            return (
              <motion.li
                key={cert.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ delay: (i % 4) * 0.07, duration: 0.45 }}
                style={{ ['--glow' as string]: hex }}
                className="glass glow-border group flex flex-col rounded-xl p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-lg border font-mono text-sm font-bold" style={{ borderColor: `${hex}55`, color: hex, background: `${hex}14` }}>
                    {cert.issuer[0]}
                  </span>
                  <span className="font-mono text-[11px] text-ink-dim">{cert.year}</span>
                </div>
                <p className="mt-3 text-sm font-medium leading-snug text-white">{cert.name}</p>
                <p className="mt-1 text-xs text-ink-muted">{cert.issuer}</p>
                <div className="mt-auto flex items-center gap-2 pt-4">
                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.25 + (i % 4) * 0.1, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full origin-left rounded-full"
                      style={{ background: hex, boxShadow: `0 0 8px ${hex}` }}
                    />
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: hex }}>
                    complete
                  </span>
                </div>
              </motion.li>
            )
          })}
        </ul>

        {/* Awards */}
        <h3 className="mt-14 flex items-center gap-2 font-mono text-sm text-ink-muted">
          <Award size={16} className="text-amber-200" /> awards & honours
        </h3>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {awards.map((a, i) => (
            <motion.li
              key={a.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: (i % 3) * 0.07, duration: 0.45 }}
              style={{ ['--glow' as string]: '#fcd34d' }}
              className="glass glow-border flex items-start gap-3 rounded-xl p-4"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-amber-300/30 bg-amber-300/10 text-amber-200">
                {i === 0 ? <Medal size={17} /> : <Award size={17} />}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium leading-snug text-white">{a.title}</p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {a.detail} <span className="font-mono text-ink-dim">· {a.year}</span>
                </p>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}
