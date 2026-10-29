'use client'

import { motion } from 'framer-motion'

interface Props {
  index: string
  command: string
  title: string
  lead?: string
}

/** Section title styled as a shell prompt: `02 ~/projects $ ls`. */
export default function SectionHeading({ index, command, title, lead }: Props) {
  return (
    <motion.header
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="mb-10 md:mb-14"
    >
      <p className="font-mono text-xs text-ink-dim sm:text-sm">
        <span className="text-violet-soft">{index}</span>
        <span className="mx-2 text-ink-dim">{'//'}</span>
        <span className="text-code-green">~</span>
        <span className="text-ink-muted">/{command.split(' ')[0]}</span>
        <span className="text-cyan-glow"> $ </span>
        <span className="text-ink">{command.split(' ').slice(1).join(' ')}</span>
      </p>
      <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl md:text-5xl">{title}</h2>
      {lead && <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">{lead}</p>}
    </motion.header>
  )
}
