import { profile } from '@/content/portfolioData'
import { GithubIcon, LinkedinIcon } from './icons'

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.06] px-4 py-10 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 font-mono text-xs text-ink-dim sm:flex-row">
        <p>
          <span className="text-code-green">©</span> {new Date().getFullYear()} {profile.name} <span className="mx-1">·</span> built with Next.js, Tailwind & Framer Motion
        </p>
        <div className="flex items-center gap-4">
          <a href={profile.socials.github.href} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="transition hover:text-cyan-glow">
            <GithubIcon size={17} />
          </a>
          <a href={profile.socials.linkedin.href} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="transition hover:text-cyan-glow">
            <LinkedinIcon size={16} />
          </a>
          <a href="#top" className="transition hover:text-cyan-glow">
            cd ~ ↑
          </a>
        </div>
      </div>
    </footer>
  )
}
