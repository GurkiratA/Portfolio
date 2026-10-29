'use client'

import { forwardRef, type MouseEvent } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Brain, Cpu, Gamepad2, Trophy } from 'lucide-react'
import type { Project } from '@/content/portfolioData'

export const ACCENTS = {
  cyan: { hex: '#00f3ff', text: 'text-cyan-glow', border: 'border-cyan-glow/30', bg: 'bg-cyan-glow/10', shadow: 'hover:shadow-glow-cyan', chipHover: 'group-hover:border-cyan-glow/25', solid: 'border-cyan-glow' },
  violet: { hex: '#9d5cff', text: 'text-violet-soft', border: 'border-violet-soft/30', bg: 'bg-violet-glow/15', shadow: 'hover:shadow-glow-violet', chipHover: 'group-hover:border-violet-soft/30', solid: 'border-violet-soft' },
  green: { hex: '#00ff66', text: 'text-code-green', border: 'border-code-green/30', bg: 'bg-code-green/10', shadow: 'hover:shadow-glow-green', chipHover: 'group-hover:border-code-green/25', solid: 'border-code-green' },
} as const

const CATEGORY_ICON = { ai: Brain, systems: Cpu, games: Gamepad2 }

interface Props {
  project: Project
  index: number
  onOpen: (slug: string) => void
}

/** Glass card with a cursor-tracking spotlight and a rotating glow border. */
const ProjectCard = forwardRef<HTMLElement, Props>(function ProjectCard({ project, index, onOpen }, ref) {
  const accent = ACCENTS[project.accent]
  const Icon = CATEGORY_ICON[project.categories[0]]

  const onMove = (e: MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }

  return (
    <motion.article
      ref={ref}
      layout
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2 } }}
      transition={{ duration: 0.45, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={onMove}
      style={{ ['--glow' as string]: accent.hex }}
      className="glass glow-border group relative flex flex-col overflow-hidden rounded-2xl transition-transform duration-300 hover:-translate-y-1"
    >
      {/* Spotlight that follows the cursor. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: `radial-gradient(420px circle at var(--mx, 50%) var(--my, 0%), ${accent.hex}14, transparent 45%)` }}
      />

      <div className="relative flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <span className={`grid h-11 w-11 place-items-center rounded-xl border ${accent.border} ${accent.bg} ${accent.text}`}>
            <Icon size={21} />
          </span>
          <span className="font-mono text-xs text-ink-dim">{project.year}</span>
        </div>

        <h3 className="mt-5 text-xl font-semibold tracking-tight text-white">
          <button type="button" onClick={() => onOpen(project.slug)} className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {project.title}
          </button>
        </h3>
        <p className={`mt-1 font-mono text-xs ${accent.text}`}>{project.subtitle}</p>

        {project.badge && (
          <p className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-300/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-200">
            <Trophy size={12} /> {project.badge}
          </p>
        )}

        <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-ink-muted">{project.summary}</p>

        <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Technologies">
          {project.tech.map((t) => (
            <li key={t} className={`chip border-white/10 bg-white/[0.03] text-ink-muted transition-colors ${accent.chipHover} group-hover:text-ink`}>
              {t}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex items-center justify-between pt-6 font-mono text-xs">
          <span className="text-ink-dim">
            <span className={accent.text}>$</span> open {project.slug}
          </span>
          <span className={`inline-flex items-center gap-1 ${accent.text} transition-transform group-hover:translate-x-0.5`}>
            details <ArrowUpRight size={14} />
          </span>
        </div>
      </div>
    </motion.article>
  )
})

export default ProjectCard
