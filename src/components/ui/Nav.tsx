'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { FileText, Menu, X } from 'lucide-react'
import { navLinks, profile } from '@/content/portfolioData'

export default function Nav() {
  const [active, setActive] = useState('')
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    // The active link is the section crossing the upper third of the viewport.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id)
      },
      { rootMargin: '-30% 0px -65% 0px' },
    )
    for (const { id } of navLinks) {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    }
    const hero = document.getElementById('top')
    if (hero) observer.observe(hero)
    return () => {
      window.removeEventListener('scroll', onScroll)
      observer.disconnect()
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <motion.div style={{ scaleX: progress }} className="absolute inset-x-0 top-0 h-[2px] origin-left bg-gradient-to-r from-cyan-glow via-violet-soft to-code-green" />
      <div className="px-3 pt-3 sm:px-4">
      <nav
        aria-label="Primary"
        className={`mx-auto flex max-w-6xl items-center justify-between rounded-2xl border px-4 py-2.5 transition-all duration-300 sm:px-5 ${
          scrolled || open ? 'glass shadow-[0_8px_32px_-12px_rgba(0,0,0,0.7)]' : 'border-transparent'
        }`}
      >
        <a href="#top" className="group flex items-center gap-2 font-mono text-sm" onClick={() => setOpen(false)}>
          <span className="grid h-8 w-8 place-items-center rounded-lg border border-cyan-glow/40 bg-cyan-glow/10 text-cyan-glow shadow-glow-cyan transition-transform group-hover:scale-105">
            &gt;_
          </span>
          <span className="text-ink">
            {profile.handle}
            <span className="text-code-green">@</span>
            <span className="text-ink-muted">guelph</span>
          </span>
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {navLinks.map(({ id, label }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={active === id ? 'true' : undefined}
                className={`relative isolate rounded-lg px-3 py-1.5 font-mono text-sm transition-colors ${active === id ? 'text-white' : 'text-ink-muted hover:text-white'}`}
              >
                {active === id && (
                  <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-lg border border-cyan-glow/30 bg-cyan-glow/10" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
                )}
                <span className="text-cyan-glow/70">./</span>
                {label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <a
            href={profile.resume}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-lg border border-violet-soft/40 bg-violet-glow/15 px-3 py-1.5 font-mono text-sm text-violet-soft transition hover:bg-violet-glow/25 hover:shadow-glow-violet sm:inline-flex"
          >
            <FileText size={15} /> resume
          </a>
          <button
            type="button"
            className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-ink md:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="glass mx-3 mt-2 rounded-2xl p-2 sm:mx-4 md:hidden"
          >
            <ul>
              {navLinks.map(({ id, label }) => (
                <li key={id}>
                  <a href={`#${id}`} onClick={() => setOpen(false)} className={`block rounded-lg px-4 py-3 font-mono text-sm ${active === id ? 'bg-cyan-glow/10 text-white' : 'text-ink-muted'}`}>
                    <span className="text-cyan-glow/70">./</span>
                    {label}
                  </a>
                </li>
              ))}
              <li>
                <a href={profile.resume} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-lg px-4 py-3 font-mono text-sm text-violet-soft">
                  <FileText size={15} /> resume.pdf
                </a>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
