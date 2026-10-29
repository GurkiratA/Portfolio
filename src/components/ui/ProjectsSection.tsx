'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { projectFilters, projects, type ProjectCategory } from '@/content/portfolioData'
import { onOpenProject } from '@/lib/events'
import ProjectCard from './ProjectCard'
import ProjectModal from './ProjectModal'
import SectionHeading from './SectionHeading'

export default function ProjectsSection() {
  const [filter, setFilter] = useState<'all' | ProjectCategory>('all')
  const [openSlug, setOpenSlug] = useState<string | null>(null)

  const visible = useMemo(() => (filter === 'all' ? projects : projects.filter((p) => p.categories.includes(filter))), [filter])
  const counts = useMemo(
    () => Object.fromEntries(projectFilters.map((f) => [f.id, f.id === 'all' ? projects.length : projects.filter((p) => p.categories.includes(f.id as ProjectCategory)).length])),
    [],
  )
  const openProject = projects.find((p) => p.slug === openSlug) ?? null

  const close = useCallback(() => setOpenSlug(null), [])
  // Step through the projects currently shown, wrapping at either end.
  const step = useCallback(
    (dir: 1 | -1) =>
      setOpenSlug((slug) => {
        const list = visible.some((p) => p.slug === slug) ? visible : projects
        const i = list.findIndex((p) => p.slug === slug)
        return list[(i + dir + list.length) % list.length].slug
      }),
    [visible],
  )

  useEffect(
    () =>
      onOpenProject((slug) => {
        if (projects.some((p) => p.slug === slug)) setOpenSlug(slug)
      }),
    [],
  )

  return (
    <section id="projects" className="relative px-4 py-24 sm:px-6 md:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          index="02"
          command="projects ls --featured"
          title="Things I’ve built."
          lead="From voice-first AI agents with real safety rails to C parsers and Java game engines. Open any card for the full breakdown."
        />

        <div role="tablist" aria-label="Filter projects" className="mb-8 flex flex-wrap gap-2">
          {projectFilters.map((f) => {
            const selected = filter === f.id
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="project-grid"
                onClick={() => setFilter(f.id)}
                className={`relative isolate rounded-lg px-4 py-2 font-mono text-sm transition-colors ${selected ? 'text-obsidian' : 'border border-white/10 bg-white/[0.02] text-ink-muted hover:border-white/20 hover:text-white'}`}
              >
                {selected && <motion.span layoutId="project-filter" className="absolute inset-0 -z-10 rounded-lg bg-cyan-glow shadow-glow-cyan" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />}
                {f.label}
                <span className={`ml-2 text-xs ${selected ? 'text-obsidian/70' : 'text-ink-dim'}`}>{counts[f.id]}</span>
              </button>
            )
          })}
        </div>

        <motion.div id="project-grid" role="tabpanel" layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((p, i) => (
              <ProjectCard key={p.slug} project={p} index={i} onOpen={setOpenSlug} />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      <ProjectModal project={openProject} onClose={close} onStep={step} />
    </section>
  )
}
