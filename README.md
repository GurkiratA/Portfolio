# Gurkirat Singh Ater — Portfolio

CS Honours @ University of Guelph · AI Specialization & Statistics Minor.

A dark, AI-themed portfolio built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**,
**Framer Motion** and **Lucide** icons. No backend, no API keys.

## Getting started

Requires Node.js 18.18+ (20+ recommended).

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm start          # serve the production build
npm run lint       # ESLint (next/core-web-vitals + TypeScript)
npm run typecheck  # tsc --noEmit
```

Deploys as-is to Vercel (import the repo, no settings needed) or any host that runs `next start`.

## Where things live

| Path | What it is |
|---|---|
| `src/content/portfolioData.ts` | **Everything the site says**: profile, links, projects, skills, certifications, awards, timeline, terminal script |
| `src/app/layout.tsx` | Fonts (self-hosted Inter + JetBrains Mono), metadata |
| `src/app/page.tsx` | Page composition |
| `src/app/globals.css` | Design tokens, glass + rotating glow-border effects, reduced-motion rules |
| `src/components/ui/NeuralBackground.tsx` | Canvas neural network: drifting nodes, synapse links, cursor "firing", floating math/code glyphs |
| `src/components/ui/Hero.tsx` | Terminal typing intro + GitHub / LinkedIn / Resume / Email links |
| `src/components/ui/AIModelGraph.tsx` | Interactive SVG neural network "model card" (About section) |
| `src/components/ui/ProjectsSection.tsx`, `ProjectCard.tsx`, `ProjectModal.tsx` | Filterable project grid (All · AI/Agents · Systems/C · Games/Java) and detail modal |
| `src/components/ui/ExperienceTimeline.tsx` | Scroll-filled timeline |
| `src/components/ui/SkillsGrid.tsx` | Skill category filters, skill → project links, certifications, awards |
| `src/components/ui/ContactSection.tsx`, `InteractiveTerminal.tsx` | Contact links and a working mini shell |
| `public/` | Resume PDF, project screenshots, icon |

## Editing content

- **Add a project:** append to `projects` in `portfolioData.ts`. `categories` controls which filter
  tabs show it; `images` (optional) go in `public/images/`.
- **Skills:** each skill has a `category` and optional `usedIn` project slugs — those power the
  "used in N projects" coverage bars and the clickable links under the skill grid.
- **Resume:** replace `public/Gurkirat_Singh_Ater_Resume.pdf` (or change `profile.resume`).

## Terminal commands

`help`, `whoami`, `projects`, `open <project>`, `skills [ai|languages|web|tools]`, `certs`, `awards`,
`experience`, `education`, `contact`, `email`, `resume`, `github`, `linkedin`, `cd <section>`,
`history`, `clear` — with ↑/↓ history and Tab completion.

## Accessibility & performance

- Every animation respects `prefers-reduced-motion` (the canvas draws one still frame).
- The canvas pauses when the tab is hidden and scales node count to screen size.
- Modal traps focus, closes on Escape, and supports ←/→ to step through projects.
- No horizontal scroll from 375px up; zero console errors in production.
