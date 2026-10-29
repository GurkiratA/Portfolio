'use client'

import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, FileText, Mail, MapPin } from 'lucide-react'
import { education, profile, stats } from '@/content/portfolioData'
import { GithubIcon, LinkedinIcon } from './icons'

type Line = { kind: 'cmd' | 'out'; text: string }

// Flatten the script into the lines the terminal will show, in order.
const SCRIPT: Line[] = profile.terminalScript.flatMap(({ cmd, out }) => [
  { kind: 'cmd' as const, text: cmd },
  ...out.map((text) => ({ kind: 'out' as const, text })),
])

/** Types commands character by character; outputs appear line by line. */
function useTypedScript(enabled: boolean) {
  const [lineIndex, setLineIndex] = useState(0)
  const [charIndex, setCharIndex] = useState(0)
  const done = lineIndex >= SCRIPT.length

  useEffect(() => {
    if (!enabled) {
      setLineIndex(SCRIPT.length)
      return
    }
    if (done) return
    const line = SCRIPT[lineIndex]
    let delay: number
    let next: () => void
    if (line.kind === 'out') {
      delay = 110
      next = () => {
        setLineIndex((i) => i + 1)
        setCharIndex(0)
      }
    } else if (charIndex < line.text.length) {
      delay = charIndex === 0 ? 380 : 26 + Math.random() * 40
      next = () => setCharIndex((c) => c + 1)
    } else {
      delay = 260
      next = () => {
        setLineIndex((i) => i + 1)
        setCharIndex(0)
      }
    }
    const t = setTimeout(next, delay)
    return () => clearTimeout(t)
  }, [enabled, lineIndex, charIndex, done])

  return { lineIndex, charIndex, done }
}

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: 0.1 + i * 0.09, duration: 0.7, ease: [0.22, 1, 0.36, 1] as const } }),
}

export default function Hero() {
  const reduceMotion = useReducedMotion()
  const { lineIndex, charIndex, done } = useTypedScript(!reduceMotion)

  const ctas = [
    { label: 'GitHub', href: profile.socials.github.href, icon: <GithubIcon size={17} />, external: true },
    { label: 'LinkedIn', href: profile.socials.linkedin.href, icon: <LinkedinIcon size={16} />, external: true },
    { label: 'Resume', href: profile.resume, icon: <FileText size={17} />, external: true },
    { label: 'Email', href: `mailto:${profile.email}`, icon: <Mail size={17} />, external: false },
  ]

  return (
    <section id="top" className="relative flex overflow-x-clip min-h-[100svh] items-center px-4 pb-16 pt-28 sm:px-6 md:pt-32">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
        <div>
          <motion.p custom={0} variants={fadeUp} initial="hidden" animate="show" className="inline-flex items-center gap-2 rounded-full border border-code-green/30 bg-code-green/[0.07] px-3 py-1 font-mono text-xs text-code-green">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-code-green opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-code-green" />
            </span>
            {profile.status}
          </motion.p>

          <motion.h1 custom={1} variants={fadeUp} initial="hidden" animate="show" className="mt-6 text-[2.6rem] font-bold leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-7xl">
            {profile.name.split(' ').slice(0, 2).join(' ')}
            <br />
            <span className="text-gradient">{profile.name.split(' ').slice(2).join(' ')}</span>
          </motion.h1>

          <motion.p custom={2} variants={fadeUp} initial="hidden" animate="show" className="mt-5 font-mono text-sm text-cyan-glow sm:text-base">
            {'// '}
            {profile.role}
          </motion.p>

          <motion.p custom={3} variants={fadeUp} initial="hidden" animate="show" className="mt-4 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
            CS Honours at the <span className="text-ink">{education.school}</span>, specializing in <span className="text-ink">{education.specialization}</span> with a minor in{' '}
            <span className="text-ink">{education.minor}</span>. {profile.intro}
          </motion.p>

          <motion.ul custom={4} variants={fadeUp} initial="hidden" animate="show" className="mt-8 flex flex-wrap gap-3">
            {ctas.map(({ label, href, icon, external }, i) => (
              <li key={label}>
                <a
                  href={href}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className={`group inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all duration-300 ${
                    i === 0
                      ? 'border-cyan-glow/50 bg-cyan-glow/10 text-cyan-glow hover:bg-cyan-glow/20 hover:shadow-glow-cyan'
                      : 'border-white/10 bg-white/[0.03] text-ink hover:border-white/25 hover:bg-white/[0.07]'
                  }`}
                >
                  {icon}
                  {label}
                  {external && <ArrowUpRight size={14} className="opacity-50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />}
                </a>
              </li>
            ))}
          </motion.ul>

          <motion.p custom={5} variants={fadeUp} initial="hidden" animate="show" className="mt-6 flex items-center gap-1.5 font-mono text-xs text-ink-dim">
            <MapPin size={13} /> {profile.location}
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.35, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <div aria-hidden="true" className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-br from-cyan-glow/20 via-violet-glow/20 to-transparent opacity-70 blur-3xl" />
          <div className="glass glow-border overflow-hidden rounded-2xl shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
            <div className="flex items-center gap-2 border-b border-white/[0.06] bg-white/[0.02] px-4 py-3">
              <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
              <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
              <span className="h-3 w-3 rounded-full bg-[#28c840]" />
              <span className="ml-3 truncate font-mono text-xs text-ink-dim">gurkirat@guelph: ~/portfolio — zsh</span>
            </div>
            <div className="relative min-h-[300px] p-5 font-mono text-[13px] leading-7 sm:min-h-[320px] sm:text-sm" role="img" aria-label={`Terminal introducing ${profile.name}, ${profile.role}.`}>
              <div aria-hidden="true">
                {SCRIPT.slice(0, Math.min(lineIndex + 1, SCRIPT.length)).map((line, i) => {
                  const isCurrent = i === lineIndex && !done
                  if (line.kind === 'out') {
                    if (isCurrent) return null
                    return (
                      <div key={i} className="whitespace-pre-wrap break-words pl-4 text-ink-muted">
                        {line.text.startsWith('>') ? <span className="text-code-green">{line.text}</span> : line.text}
                      </div>
                    )
                  }
                  return (
                    <div key={i} className="break-words">
                      <span className="text-code-green">➜</span> <span className="text-cyan-glow">~</span>{' '}
                      <span className="text-ink">{isCurrent ? line.text.slice(0, charIndex) : line.text}</span>
                      {isCurrent && <span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 animate-blink bg-cyan-glow" />}
                    </div>
                  )
                })}
                {done && (
                  <div>
                    <span className="text-code-green">➜</span> <span className="text-cyan-glow">~</span> <span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 animate-blink bg-cyan-glow" />
                  </div>
                )}
              </div>
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="h-1/3 w-full animate-scan bg-gradient-to-b from-transparent via-cyan-glow/[0.04] to-transparent" />
              </div>
            </div>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + i * 0.08, duration: 0.5 }}
                className="glass rounded-xl px-3 py-3 text-center"
              >
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-mono text-xl font-semibold text-white">{s.value}</dd>
                <dd className="mt-0.5 text-[11px] leading-tight text-ink-dim">{s.label}</dd>
              </motion.div>
            ))}
          </dl>
        </motion.div>
      </div>

      <a href="#about" aria-label="Scroll to about" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[11px] text-ink-dim transition hover:text-cyan-glow md:flex">
        scroll
        <span className="flex h-8 w-5 justify-center rounded-full border border-current pt-1.5">
          <motion.span animate={reduceMotion ? undefined : { y: [0, 8, 0] }} transition={{ duration: 1.6, repeat: Infinity }} className="h-1.5 w-1 rounded-full bg-current" />
        </span>
      </a>
    </section>
  )
}
