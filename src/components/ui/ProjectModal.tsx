'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, Trophy, X } from 'lucide-react'
import type { Project } from '@/content/portfolioData'
import { ACCENTS } from './ProjectCard'
import { GithubIcon } from './icons'

interface Props {
  project: Project | null
  onClose: () => void
  onStep: (dir: 1 | -1) => void
}

export default function ProjectModal({ project, onClose, onStep }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const [shot, setShot] = useState(0)
  const open = project !== null

  useEffect(() => setShot(0), [project?.slug])

  // Scroll lock, focus management and keyboard controls while open.
  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const { overflow, paddingRight } = document.body.style
    const scrollbar = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = 'hidden'
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`
    closeRef.current?.focus({ preventScroll: true })

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') onStep(1)
      else if (e.key === 'ArrowLeft') onStep(-1)
      else if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
        if (focusable.length === 0) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      document.body.style.paddingRight = paddingRight
      previouslyFocused?.focus({ preventScroll: true })
    }
  }, [open, onClose, onStep])

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="overlay"
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            ref={dialogRef}
            key={project.slug}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{ opacity: 0, y: 60, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            style={{ ['--glow' as string]: ACCENTS[project.accent].hex }}
            className="relative max-h-[92svh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-t-3xl border border-white/10 bg-obsidian-800/95 shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:rounded-3xl"
          >
            <ModalBody project={project} shot={shot} setShot={setShot} closeRef={closeRef} onClose={onClose} onStep={onStep} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function ModalBody({
  project,
  shot,
  setShot,
  closeRef,
  onClose,
  onStep,
}: {
  project: Project
  shot: number
  setShot: (n: number) => void
  closeRef: React.RefObject<HTMLButtonElement | null>
  onClose: () => void
  onStep: (dir: 1 | -1) => void
}) {
  const accent = ACCENTS[project.accent]
  const image = project.images?.[shot]

  return (
    <>
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-white/[0.06] bg-obsidian-800/90 px-5 py-3 backdrop-blur-xl sm:px-7">
        <span className="truncate font-mono text-xs text-ink-dim">
          <span className={accent.text}>~/projects/</span>
          {project.slug}
        </span>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => onStep(-1)} aria-label="Previous project" className="grid h-8 w-8 place-items-center rounded-lg text-ink-muted transition hover:bg-white/5 hover:text-white">
            <ChevronLeft size={18} />
          </button>
          <button type="button" onClick={() => onStep(1)} aria-label="Next project" className="grid h-8 w-8 place-items-center rounded-lg text-ink-muted transition hover:bg-white/5 hover:text-white">
            <ChevronRight size={18} />
          </button>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close project details" className="ml-1 grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-ink transition hover:border-white/25 hover:bg-white/5">
            <X size={17} />
          </button>
        </div>
      </div>

      <div className="px-5 pb-8 pt-6 sm:px-7">
        <p className={`font-mono text-xs ${accent.text}`}>
          {project.year} · {project.subtitle}
        </p>
        <h3 id="project-modal-title" className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {project.title}
        </h3>
        {project.badge && (
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-300/10 px-3 py-1 text-xs font-medium text-amber-200">
            <Trophy size={13} /> {project.badge}
          </p>
        )}
        <p className="mt-5 text-base leading-relaxed text-ink-muted">{project.summary}</p>

        {image && (
          <figure className="mt-7">
            <div className="relative overflow-hidden rounded-xl border border-white/10 bg-black/40">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={image.src} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes="(min-width: 768px) 720px, 100vw" className="h-auto w-full" />
                </motion.div>
              </AnimatePresence>
            </div>
            <figcaption className="mt-2 text-xs leading-relaxed text-ink-dim">{image.alt}</figcaption>
            {project.images!.length > 1 && (
              <div className="mt-3 flex gap-2" role="group" aria-label="Screenshots">
                {project.images!.map((img, i) => (
                  <button
                    key={img.src}
                    type="button"
                    onClick={() => setShot(i)}
                    aria-label={`Screenshot ${i + 1}`}
                    aria-pressed={i === shot}
                    className={`relative h-14 w-24 overflow-hidden rounded-lg border transition ${i === shot ? `${accent.solid} opacity-100` : 'border-white/10 opacity-50 hover:opacity-80'}`}
                  >
                    <Image src={img.src} alt="" fill sizes="96px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </figure>
        )}

        {project.architecture && (
          <div className="mt-8">
            <h4 className="font-mono text-xs uppercase tracking-widest text-ink-dim">pipeline</h4>
            <ol className="mt-3 flex flex-wrap items-center gap-y-2">
              {project.architecture.map((step, i) => (
                <motion.li
                  key={step}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + i * 0.07 }}
                  className="flex items-center"
                >
                  <span className={`rounded-md border ${accent.border} ${accent.bg} px-2.5 py-1 font-mono text-[11px] text-ink`}>{step}</span>
                  {i < project.architecture!.length - 1 && <ChevronRight size={14} className={`mx-1 ${accent.text} opacity-60`} />}
                </motion.li>
              ))}
            </ol>
          </div>
        )}

        <div className="mt-8">
          <h4 className="font-mono text-xs uppercase tracking-widest text-ink-dim">highlights</h4>
          <ul className="mt-3 space-y-3">
            {project.highlights.map((h, i) => (
              <motion.li key={h} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.06 }} className="flex gap-3 text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                <Check size={16} className={`mt-0.5 shrink-0 ${accent.text}`} />
                <span>{h}</span>
              </motion.li>
            ))}
          </ul>
        </div>

        <div className="mt-8">
          <h4 className="font-mono text-xs uppercase tracking-widest text-ink-dim">stack</h4>
          <ul className="mt-3 flex flex-wrap gap-2">
            {project.tech.map((t) => (
              <li key={t} className={`chip ${accent.border} ${accent.bg} ${accent.text}`}>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-9 flex flex-wrap gap-3">
          {project.links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 rounded-xl border ${accent.border} ${accent.bg} px-4 py-2.5 text-sm font-medium ${accent.text} transition ${accent.shadow}`}
            >
              <GithubIcon size={16} /> {l.label} <ArrowUpRight size={14} />
            </a>
          ))}
        </div>
      </div>
    </>
  )
}
