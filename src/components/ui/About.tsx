'use client'

import { motion } from 'framer-motion'
import { GraduationCap, Sparkles } from 'lucide-react'
import { about, education } from '@/content/portfolioData'
import AIModelGraph from './AIModelGraph'
import SectionHeading from './SectionHeading'

export default function About() {
  return (
    <section id="about" className="relative px-4 py-24 sm:px-6 md:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeading index="01" command="about cat README.md" title="Statistics in, intelligent systems out." />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-5 text-base leading-relaxed text-ink-muted sm:text-[17px]"
          >
            {about.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}

            <div className="glass glow-border mt-8 rounded-2xl p-5">
              <div className="flex items-start gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-cyan-glow/30 bg-cyan-glow/10 text-cyan-glow">
                  <GraduationCap size={22} />
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-white">{education.school}</p>
                  <p className="mt-0.5 text-sm text-ink-muted">{education.degree}</p>
                  <p className="mt-1 font-mono text-xs text-ink-dim">{education.period}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="chip border-cyan-glow/30 bg-cyan-glow/10 text-cyan-glow">AI specialization</span>
                    <span className="chip border-violet-soft/30 bg-violet-glow/10 text-violet-soft">Statistics minor</span>
                    <span className="chip border-code-green/30 bg-code-green/10 text-code-green">Co-op</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="glass glow-border self-start rounded-2xl p-4 sm:p-6 lg:sticky lg:top-24"
          >
            <div className="mb-4 flex items-center justify-between gap-3 font-mono text-xs">
              <span className="text-ink-muted">
                <span className="text-violet-soft">model</span>.summary()
              </span>
              <span className="inline-flex items-center gap-1.5 text-code-green">
                <Sparkles size={13} /> training…
              </span>
            </div>
            <AIModelGraph />
            <p className="mt-4 border-t border-white/[0.06] pt-4 font-mono text-[11px] leading-relaxed text-ink-dim sm:text-xs">
              <span className="text-cyan-glow">{'>>>'}</span> hover a node to trace its connections · params: curiosity × coursework × side projects
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
