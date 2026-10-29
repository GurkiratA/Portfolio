'use client'

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { awards, certifications, education, navLinks, profile, projects, skills, timeline, type SkillCategory } from '@/content/portfolioData'
import { openProject } from '@/lib/events'

type Entry = { id: number; input?: string; output: ReactNode }

const C = {
  cyan: 'text-cyan-glow',
  green: 'text-code-green',
  violet: 'text-violet-soft',
  muted: 'text-ink-muted',
  dim: 'text-ink-dim',
  red: 'text-rose-400',
}

const COMMANDS: { name: string; args?: string; desc: string }[] = [
  { name: 'help', desc: 'list available commands' },
  { name: 'whoami', desc: 'who is this?' },
  { name: 'projects', desc: 'list featured projects' },
  { name: 'open', args: '<project>', desc: 'open a project’s details' },
  { name: 'skills', args: '[ai|languages|web|tools]', desc: 'list skills, optionally by category' },
  { name: 'certs', desc: 'list certifications' },
  { name: 'awards', desc: 'list awards & honours' },
  { name: 'experience', desc: 'print the timeline' },
  { name: 'education', desc: 'degree, specialization & minor' },
  { name: 'contact', desc: 'how to reach me' },
  { name: 'email', desc: 'copy my email to the clipboard' },
  { name: 'resume', desc: 'open my resume (PDF)' },
  { name: 'github', desc: 'open my GitHub' },
  { name: 'linkedin', desc: 'open my LinkedIn' },
  { name: 'cd', args: '<section>', desc: 'scroll to a section' },
  { name: 'history', desc: 'show command history' },
  { name: 'clear', desc: 'clear the terminal' },
]

const SKILL_CATS: SkillCategory[] = ['ai', 'languages', 'web', 'tools']

function Row({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`whitespace-pre-wrap break-words ${className}`}>{children}</div>
}

const linkCls = 'underline decoration-white/20 underline-offset-4 hover:text-cyan-glow hover:decoration-cyan-glow'

const WELCOME: ReactNode = (
  <>
    <Row className={C.green}>gurkirat-os v1.0.0 — interactive shell</Row>
    <Row className={C.muted}>
      Type <span className={C.cyan}>help</span> to see what I can do. Try <span className={C.cyan}>open mediq</span>.
    </Row>
  </>
)

export default function InteractiveTerminal() {
  const [entries, setEntries] = useState<Entry[]>([{ id: 0, output: WELCOME }])
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [cursor, setCursor] = useState<number | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const nextId = useRef(1)

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [entries])

  const run = (raw: string): ReactNode | 'clear' => {
    const [cmd = '', ...args] = raw.trim().split(/\s+/)
    const arg = args.join(' ').toLowerCase()

    switch (cmd.toLowerCase()) {
      case '':
        return null
      case 'help':
      case '?':
        return (
          <>
            <div className="grid gap-x-4 sm:grid-cols-[auto_1fr]">
              {COMMANDS.map((c) => (
                <div key={c.name} className="contents">
                  <span className={C.cyan}>
                    {c.name}
                    {c.args && <span className={C.dim}> {c.args}</span>}
                  </span>
                  <span className={`${C.muted} mb-1 pl-4 sm:mb-0 sm:pl-0`}>{c.desc}</span>
                </div>
              ))}
            </div>
            <Row className={`${C.dim} mt-1`}>tip: ↑/↓ for history, Tab to autocomplete</Row>
          </>
        )
      case 'whoami':
      case 'about':
        return (
          <>
            <Row className="font-semibold text-white">{profile.name}</Row>
            <Row className={C.cyan}>{profile.role}</Row>
            <Row className={C.muted}>{profile.headline}</Row>
          </>
        )
      case 'projects':
      case 'ls':
        return (
          <>
            {projects.map((p) => (
              <Row key={p.slug}>
                <button type="button" onClick={() => openProject(p.slug)} className={`${C.green} ${linkCls}`}>
                  {p.slug}
                </button>
                <span className={C.dim}>{' '.repeat(Math.max(1, 16 - p.slug.length))}</span>
                <span className="text-ink">{p.title}</span>
                <span className={C.dim}> — {p.tech.slice(0, 3).join(', ')}</span>
              </Row>
            ))}
            <Row className={`${C.dim} mt-1`}>
              run <span className={C.cyan}>open &lt;slug&gt;</span> for details
            </Row>
          </>
        )
      case 'open':
      case 'cat': {
        const p = projects.find((x) => x.slug === arg || x.title.toLowerCase().replace(/[^a-z]/g, '') === arg.replace(/[^a-z]/g, ''))
        if (!p) return <Row className={C.red}>open: no such project: {arg || '(none)'} — try `projects`</Row>
        openProject(p.slug)
        return <Row className={C.green}>opening {p.title}…</Row>
      }
      case 'skills': {
        const cats = arg ? SKILL_CATS.filter((c) => c.startsWith(arg)) : SKILL_CATS
        if (cats.length === 0) return <Row className={C.red}>skills: unknown category &quot;{arg}&quot; (ai | languages | web | tools)</Row>
        return cats.map((cat) => (
          <Row key={cat}>
            <span className={C.violet}>{cat.padEnd(10)}</span>
            <span className="text-ink">
              {skills
                .filter((s) => s.category === cat)
                .map((s) => s.name)
                .join(' · ')}
            </span>
          </Row>
        ))
      }
      case 'certs':
      case 'certifications':
        return certifications.map((c) => (
          <Row key={c.name}>
            <span className={C.green}>✔ </span>
            <span className="text-ink">{c.name}</span>
            <span className={C.dim}>
              {' '}
              — {c.issuer}, {c.year}
            </span>
          </Row>
        ))
      case 'awards':
        return awards.map((a) => (
          <Row key={a.title}>
            <span className="text-amber-200">★ </span>
            <span className="text-ink">{a.title}</span>
            <span className={C.dim}> ({a.year})</span>
          </Row>
        ))
      case 'experience':
      case 'git':
        return timeline.map((t, i) => (
          <Row key={i}>
            <span className="text-amber-200">{t.period.padEnd(13)}</span>
            <span className="text-ink">{t.title}</span>
            <span className={C.dim}> @ {t.org}</span>
          </Row>
        ))
      case 'education':
        return (
          <>
            <Row className="text-ink">{education.degree}</Row>
            <Row className={C.muted}>
              {education.school} · {education.period}
            </Row>
            <Row>
              <span className={C.cyan}>specialization </span>
              {education.specialization}
              <span className={C.violet}> minor </span>
              {education.minor}
            </Row>
          </>
        )
      case 'contact':
        return (
          <>
            <Row>
              <span className={C.cyan}>{'email'.padEnd(10)}</span>
              <a href={`mailto:${profile.email}`} className={linkCls}>
                {profile.email}
              </a>
            </Row>
            {Object.values(profile.socials).map((s) => (
              <Row key={s.label}>
                <span className={C.cyan}>{s.label.toLowerCase().padEnd(10)}</span>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className={linkCls}>
                  {s.display}
                </a>
              </Row>
            ))}
          </>
        )
      case 'email':
        navigator.clipboard?.writeText(profile.email).catch(() => {})
        return <Row className={C.green}>copied {profile.email} to clipboard ✔</Row>
      case 'resume':
        window.open(profile.resume, '_blank', 'noopener,noreferrer')
        return <Row className={C.green}>opening resume.pdf…</Row>
      case 'github':
      case 'linkedin': {
        const s = profile.socials[cmd.toLowerCase() as 'github' | 'linkedin']
        window.open(s.href, '_blank', 'noopener,noreferrer')
        return <Row className={C.green}>opening {s.display}…</Row>
      }
      case 'cd': {
        const target = arg.replace(/^[~./]+/, '') || 'top'
        const known = target === 'top' || navLinks.some((l) => l.id === target)
        if (!known) return <Row className={C.red}>cd: no such section: {arg} ({navLinks.map((l) => l.id).join(' | ')})</Row>
        document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' })
        return <Row className={C.dim}>→ ~/{target}</Row>
      }
      case 'history':
        return history.length ? history.map((h, i) => <Row key={i} className={C.muted}>{`${String(i + 1).padStart(3)}  ${h}`}</Row>) : <Row className={C.dim}>(empty)</Row>
      case 'clear':
      case 'cls':
        return 'clear'
      case 'echo':
        return <Row className="text-ink">{args.join(' ')}</Row>
      case 'date':
        return <Row className="text-ink">{new Date().toString()}</Row>
      case 'pwd':
        return <Row className="text-ink">/home/gurkirat/portfolio</Row>
      case 'sudo':
        return <Row className={C.red}>nice try. this incident will be reported to the default-deny permission gate.</Row>
      case 'hire':
        return (
          <Row className={C.green}>
            great choice → <a href={`mailto:${profile.email}?subject=Co-op%20opportunity`} className={linkCls}>{profile.email}</a>
          </Row>
        )
      default:
        return (
          <Row className={C.red}>
            command not found: {cmd} — type <span className={C.cyan}>help</span>
          </Row>
        )
    }
  }

  const execute = (raw: string) => {
    const result = run(raw)
    if (raw.trim()) setHistory((h) => [...h, raw.trim()].slice(-50))
    if (result === 'clear') setEntries([])
    else setEntries((e) => [...e, { id: nextId.current++, input: raw, output: result }].slice(-60))
  }

  const submit = () => {
    execute(input)
    setInput('')
    setCursor(null)
  }

  const complete = () => {
    const parts = input.trimStart().split(/\s+/)
    if (parts.length === 1) {
      const matches = COMMANDS.map((c) => c.name).filter((n) => n.startsWith(parts[0].toLowerCase()))
      if (matches.length === 1) setInput(matches[0] + ' ')
      else if (matches.length > 1) setEntries((e) => [...e, { id: nextId.current++, input, output: <Row className={C.muted}>{matches.join('  ')}</Row> }])
      return
    }
    const pool = parts[0] === 'open' ? projects.map((p) => p.slug) : parts[0] === 'skills' ? SKILL_CATS : parts[0] === 'cd' ? navLinks.map((l) => l.id) : []
    const matches = pool.filter((n) => n.startsWith(parts[1].toLowerCase()))
    if (matches.length === 1) setInput(`${parts[0]} ${matches[0]}`)
    else if (matches.length > 1) setEntries((e) => [...e, { id: nextId.current++, input, output: <Row className={C.muted}>{matches.join('  ')}</Row> }])
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      submit()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (!history.length) return
      const i = cursor === null ? history.length - 1 : Math.max(0, cursor - 1)
      setCursor(i)
      setInput(history[i])
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (cursor === null) return
      const i = cursor + 1
      if (i >= history.length) {
        setCursor(null)
        setInput('')
      } else {
        setCursor(i)
        setInput(history[i])
      }
    } else if (e.key === 'Tab') {
      e.preventDefault()
      complete()
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault()
      setEntries([])
    }
  }

  const quick = ['help', 'projects', 'skills', 'contact', 'clear']

  return (
    <div className="glass glow-border flex flex-col overflow-hidden rounded-2xl shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
      <div className="flex items-center gap-2 border-b border-white/[0.06] bg-white/[0.02] px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
        <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
        <span className="h-3 w-3 rounded-full bg-[#28c840]" />
        <span className="ml-3 truncate font-mono text-xs text-ink-dim">guest@gurkirat-os: ~ — interactive</span>
      </div>

      {/* Clicking anywhere in the body focuses the prompt, like a real terminal. */}
      <div
        ref={scrollRef}
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest('a,button') && !window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true })
        }}
        className="h-[340px] cursor-text overflow-y-auto overscroll-contain p-4 font-mono text-[12px] leading-6 sm:h-[380px] sm:text-[13px]"
        role="log"
        aria-live="polite"
        aria-label="Terminal output"
      >
        {entries.map((entry) => (
          <div key={entry.id} className="mb-2">
            {entry.input !== undefined && (
              <Row>
                <span className={C.green}>guest</span>
                <span className={C.dim}>@</span>
                <span className={C.cyan}>gurkirat-os</span>
                <span className={C.dim}>:~$ </span>
                <span className="text-ink">{entry.input}</span>
              </Row>
            )}
            {entry.output}
          </div>
        ))}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
          className="flex items-center"
        >
          <label htmlFor="terminal-input" className="shrink-0">
            <span className={C.green}>guest</span>
            <span className={C.dim}>@</span>
            <span className={C.cyan}>gurkirat-os</span>
            <span className={C.dim}>:~$&nbsp;</span>
            <span className="sr-only">Terminal command</span>
          </label>
          <input
            id="terminal-input"
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="send"
            className="min-w-0 flex-1 bg-transparent text-ink caret-cyan-glow outline-none placeholder:text-ink-dim focus-visible:outline-none"
            placeholder="type a command…"
          />
        </form>
      </div>

      <div className="flex flex-wrap gap-2 border-t border-white/[0.06] px-4 py-3">
        {quick.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => execute(q)}
            className="rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-ink-muted transition hover:border-cyan-glow/40 hover:text-cyan-glow"
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  )
}
