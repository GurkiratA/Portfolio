'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Check, Copy, FileText, Mail, MapPin } from 'lucide-react'
import { profile } from '@/content/portfolioData'
import { GithubIcon, LinkedinIcon } from './icons'
import InteractiveTerminal from './InteractiveTerminal'
import SectionHeading from './SectionHeading'

export default function ContactSection() {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  const links = [
    { ...profile.socials.linkedin, icon: <LinkedinIcon size={18} />, hex: '#00f3ff' },
    { ...profile.socials.github, icon: <GithubIcon size={18} />, hex: '#9d5cff' },
    { label: 'Resume', display: 'Gurkirat_Singh_Ater_Resume.pdf', href: profile.resume, icon: <FileText size={18} />, hex: '#00ff66' },
  ]

  return (
    <section id="contact" className="relative px-4 py-24 sm:px-6 md:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          index="05"
          command="contact ./say-hello.sh"
          title="Let’s build something."
          lead="Looking for co-op roles in AI, data and software engineering — or just want to talk agents, MCP or statistics? My inbox is open."
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.6 }} className="flex flex-col gap-4">
            <div className="glass glow-border rounded-2xl p-6">
              <p className="flex items-center gap-2 font-mono text-xs text-ink-dim">
                <Mail size={14} className="text-cyan-glow" /> primary channel
              </p>
              <a href={`mailto:${profile.email}`} className="mt-3 block break-all text-2xl font-semibold tracking-tight text-white transition hover:text-cyan-glow sm:text-3xl">
                {profile.email}
              </a>
              <div className="mt-5 flex flex-wrap gap-3">
                <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-2 rounded-xl border border-cyan-glow/50 bg-cyan-glow/10 px-4 py-2.5 text-sm font-medium text-cyan-glow transition hover:bg-cyan-glow/20 hover:shadow-glow-cyan">
                  <Mail size={16} /> Send an email
                </a>
                <button type="button" onClick={copy} className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-ink transition hover:border-white/25">
                  {copied ? <Check size={16} className="text-code-green" /> : <Copy size={16} />}
                  <span aria-live="polite">{copied ? 'Copied!' : 'Copy address'}</span>
                </button>
              </div>
            </div>

            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                style={{ ['--glow' as string]: l.hex }}
                className="glass glow-border group flex items-center gap-4 rounded-2xl p-4 transition-transform hover:-translate-y-0.5"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border" style={{ color: l.hex, borderColor: `${l.hex}50`, background: `${l.hex}14` }}>
                  {l.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-white">{l.label}</span>
                  <span className="block truncate font-mono text-xs text-ink-muted">{l.display}</span>
                </span>
                <ArrowUpRight size={18} className="text-ink-dim transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
              </a>
            ))}

            <p className="flex items-center gap-1.5 px-1 font-mono text-xs text-ink-dim">
              <MapPin size={13} /> {profile.location}
            </p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.6, delay: 0.1 }}>
            <InteractiveTerminal />
          </motion.div>
        </div>
      </div>
    </section>
  )
}
