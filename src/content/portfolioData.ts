// Everything the site says lives in this file. Edit copy, links, projects and
// skills here; the components only read from it.

export type ProjectCategory = 'ai' | 'systems' | 'games'
export type SkillCategory = 'ai' | 'languages' | 'web' | 'tools'

export interface Link {
  label: string
  href: string
}

export interface Project {
  slug: string
  title: string
  subtitle: string
  year: string
  badge?: string
  categories: ProjectCategory[]
  accent: 'cyan' | 'violet' | 'green'
  tech: string[]
  summary: string
  highlights: string[]
  architecture?: string[]
  images?: { src: string; alt: string; width: number; height: number }[]
  links: Link[]
}

export interface Skill {
  name: string
  category: SkillCategory
  /** Slugs of projects where this skill is put to work. */
  usedIn?: string[]
}

export interface Certification {
  name: string
  issuer: string
  year: string
  track: 'ai' | 'data'
}

export interface TimelineEntry {
  period: string
  title: string
  org: string
  kind: 'education' | 'work' | 'hackathon' | 'community'
  points: string[]
}

export const profile = {
  name: 'Gurkirat Singh Ater',
  firstName: 'Gurkirat',
  handle: 'gurkirat',
  role: 'AI & Systems Developer',
  headline: 'CS Honours @ University of Guelph | AI Specialization & Statistics Minor',
  location: 'Guelph / Brampton, ON',
  status: 'open to co-op opportunities',
  email: 'gater@uoguelph.ca',
  resume: '/Gurkirat_Singh_Ater_Resume.pdf',
  siteUrl: 'https://github.com/GurkiratA',
  socials: {
    github: { label: 'GitHub', display: 'github.com/GurkiratA', href: 'https://github.com/GurkiratA' },
    linkedin: {
      label: 'LinkedIn',
      display: 'linkedin.com/in/gurkiratsinghater',
      href: 'https://www.linkedin.com/in/gurkiratsinghater',
    },
  },
  intro:
    'I build voice-first AI agents and the guardrails around them — wake words, real-time speech pipelines, ' +
    'MCP tool orchestration and default-deny permission gates — on top of a foundation in C, Java and statistics.',
  // Lines the hero terminal types out, in order.
  terminalScript: [
    { cmd: 'whoami', out: ['Gurkirat Singh Ater'] },
    { cmd: 'cat role.txt', out: ['AI & Systems Developer'] },
    {
      cmd: 'cat education.json',
      out: ['{ "school": "University of Guelph",', '  "focus": ["Artificial Intelligence", "Statistics"] }'],
    },
    { cmd: 'ls ~/projects', out: ['mediq/  jarvis/  vital/  genomic-parser/  checkers/  python-arcade/'] },
    { cmd: './status --now', out: ['> building voice agents with the Claude Agent SDK + MCP'] },
  ],
}

export const about = {
  paragraphs: [
    'I’m a Computer Science Honours (Co-op) student at the University of Guelph, specializing in Artificial ' +
      'Intelligence with a minor in Statistics. I like knowing how things work underneath — pointers and memory in C, ' +
      'object models in Java, the probability behind a prediction — and then using that to build something people can talk to.',
    'Lately that means voice-first AI agents: assistants that wake on a word, listen in real time, use tools through ' +
      'the Model Context Protocol and know when to stop and ask a human. M.E.D.I.Q. placed 2nd at Hacktoberfest Hack Day ' +
      'Guelph because it treated safety as a feature — default-deny permissions, clinician review and a full audit trail.',
    'Outside the editor I’ve worked retail at Canadian Tire, tutored students for two years, led volunteers for DECA and ' +
      'my local library, and played cricket and tennis competitively.',
  ],
}

export const education = {
  degree: 'Bachelor of Computing, Computer Science Honours (Co-op)',
  school: 'University of Guelph',
  period: '2025 – 2030',
  specialization: 'Artificial Intelligence',
  minor: 'Statistics',
}

export const stats = [
  { value: '2nd', label: 'Hacktoberfest Hack Day Guelph' },
  { value: '6', label: 'Featured projects' },
  { value: '8', label: 'Certifications' },
  { value: '10+', label: 'Languages' },
]

export const projectFilters: { id: 'all' | ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'ai', label: 'AI / Agents' },
  { id: 'systems', label: 'Systems / C' },
  { id: 'games', label: 'Games / Java' },
]

export const projects: Project[] = [
  {
    slug: 'mediq',
    title: 'M.E.D.I.Q.',
    subtitle: 'Voice-first clinical assistant',
    year: '2026',
    badge: '2nd Place · Hacktoberfest Hack Day Guelph',
    categories: ['ai'],
    accent: 'cyan',
    tech: ['React', 'TypeScript', 'Node.js', 'Claude Agent SDK', 'MCP'],
    summary:
      'A voice-first clinical assistant with wake-word activation, voice authentication, dictated SOAP notes, ' +
      'AI visit summaries, allergy screening and camera gesture control — built so the AI can draft, but never ' +
      'commit, without a clinician.',
    highlights: [
      'Wake-word activation, voice authentication and hands-free dictation of SOAP notes.',
      'AI-generated visit summaries with drug-interaction and allergy screening.',
      'Camera-based gesture control for sterile, no-touch navigation.',
      'Human-in-the-loop safeguards on the Claude Agent SDK + MCP: default-deny permission gate, role-based access and mandatory clinician review.',
      'Full MCP security audit trail of every change written to a record.',
    ],
    architecture: ['Voice / camera input', 'Wake word + auth', 'Claude Agent SDK', 'MCP tools (default-deny)', 'Clinician review', 'Audit log'],
    images: [
      {
        src: '/images/mediq-confirm.webp',
        width: 1600,
        height: 1000,
        alt: 'MEDIQ’s save dialog showing the target patient, a critical allergy warning, the exact note text and an unticked clinician-review checkbox.',
      },
      {
        src: '/images/mediq-safety.webp',
        width: 1600,
        height: 1000,
        alt: 'MEDIQ visit note screen flagging that proposed amoxicillin conflicts with a synthetic patient’s documented penicillin allergy.',
      },
      {
        src: '/images/mediq-report.webp',
        width: 1600,
        height: 1000,
        alt: 'MEDIQ clinical summary window with allergy alert, flags for review, latest vitals and active medications for a synthetic patient.',
      },
    ],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/GurkiratA/MEDIQ' }],
  },
  {
    slug: 'jarvis',
    title: 'J.A.R.V.I.S.',
    subtitle: 'Voice-controlled AI assistant',
    year: '2026',
    categories: ['ai'],
    accent: 'violet',
    tech: ['React', 'TypeScript', 'Node.js', 'Three.js', 'GLSL Shaders', 'Claude Agent SDK'],
    summary:
      'An Iron Man-inspired browser voice assistant with a holographic interface, a real-time voice pipeline with ' +
      'local wake-word detection and barge-in interruption, and tool use orchestrated across multiple MCP servers.',
    highlights: [
      'Holographic interface rendered with React, Three.js and custom GLSL shaders that react to speech.',
      'Node.js bridge running the Claude Agent SDK headlessly as the reasoning engine.',
      'Real-time voice pipeline with local wake-word detection and barge-in interruption.',
      'Multi-MCP tool orchestration behind a default-deny permission gate.',
      'SSRF-guarded media proxying so tools can’t be turned against internal hosts.',
    ],
    architecture: ['Mic stream', 'Local wake word', 'Node.js bridge', 'Claude Agent SDK', 'MCP servers', 'Three.js + GLSL HUD'],
    links: [{ label: 'GitHub profile', href: 'https://github.com/GurkiratA' }],
  },
  {
    slug: 'vital',
    title: 'VITAL OS',
    subtitle: 'Hands-free AI for the emergency room · Google Developer Groups',
    year: '2026',
    categories: ['ai'],
    accent: 'green',
    tech: ['TypeScript', 'Groq API', 'Web Speech API'],
    summary:
      'A hands-free, voice-activated AI web app for emergency rooms: surgeons query patient records and surgical ' +
      'notes through real-time speech-to-speech interaction, without breaking sterility.',
    highlights: [
      'Real-time speech-to-speech loop built on the Web Speech API and Groq’s low-latency inference.',
      'Document retrieval over patient records and surgical notes, answered aloud.',
      'J.A.R.V.I.S.-inspired interface designed to reduce cognitive load during high-pressure procedures.',
    ],
    architecture: ['Speech recognition', 'Groq LLM', 'Record retrieval', 'Speech synthesis'],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/GurkiratA/VITAL' }],
  },
  {
    slug: 'genomic-parser',
    title: 'Genomic Data Parser',
    subtitle: 'DNA CSV analysis tool',
    year: '2025',
    categories: ['systems'],
    accent: 'green',
    tech: ['C', 'Linux System API', 'Data Parsing Algorithms'],
    summary:
      'A C tool built in a Linux environment that parses DNA sequence datasets from raw CSV files, validates ' +
      'sequences, runs pattern analysis and extracts structured summaries with tight memory use.',
    highlights: [
      'Streaming CSV parser written from scratch in C — no external libraries.',
      'Sequence validation that rejects malformed bases and rows with clear errors.',
      'Pattern analysis across sequences with memory-efficient extraction into structured summaries.',
    ],
    architecture: ['Raw CSV', 'Tokenizer', 'Validator', 'Pattern analysis', 'Summary report'],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/GurkiratA/Genomic-Data-Parser-DNA-CSV-Analysis-Tool' }],
  },
  {
    slug: 'checkers',
    title: 'Java Checkers',
    subtitle: 'Console & GUI checkers game',
    year: '2025',
    categories: ['games'],
    accent: 'violet',
    tech: ['Java', 'Swing / AWT', 'Object-Oriented Design'],
    summary:
      'Classic two-player Checkers in Java, in both console and Swing GUI editions, with real-time move ' +
      'validation, jump rules, piece kinging and full game-state management.',
    highlights: [
      'Real-time move validation including forced and multi-jumps.',
      'Piece kinging and win detection driven by a single game-state model.',
      'Object-oriented design separating board, rules and rendering so the console and GUI share logic.',
    ],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/GurkiratA/Java-Checkers-Game' }],
  },
  {
    slug: 'python-arcade',
    title: 'Python Arcade & Utilities',
    subtitle: 'Pong, Snake & a calculator',
    year: '2022',
    categories: ['games'],
    accent: 'cyan',
    tech: ['Python', 'Pygame', 'Expression Parsing'],
    summary:
      'Where it started: a self-taught collection of games — two iterations of Pong and Snake — with custom ' +
      'collision physics and real-time score loops, plus a calculator that parses and validates expressions.',
    highlights: [
      'Custom collision detection and movement logic in a continuous game loop.',
      'Real-time score tracking across two iterations of Pong and a Snake game.',
      'Calculator with input parsing, arithmetic evaluation and invalid-input handling.',
    ],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/GurkiratA/Ping-Pong-Snake-and-Calculator-Games--Python' }],
  },
]

export const skillFilters: { id: 'all' | SkillCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'ai', label: 'AI / ML' },
  { id: 'languages', label: 'Systems & Languages' },
  { id: 'web', label: 'Web & Cloud' },
  { id: 'tools', label: 'Tools' },
]

export const skills: Skill[] = [
  // AI / ML & data science
  { name: 'Claude Agent SDK', category: 'ai', usedIn: ['mediq', 'jarvis'] },
  { name: 'Model Context Protocol', category: 'ai', usedIn: ['mediq', 'jarvis'] },
  { name: 'Groq API', category: 'ai', usedIn: ['vital'] },
  { name: 'PyTorch / TensorFlow', category: 'ai' },
  { name: 'Statistical Analysis', category: 'ai' },
  { name: 'Data Cleaning', category: 'ai', usedIn: ['genomic-parser'] },
  { name: 'Voice Pipelines', category: 'ai', usedIn: ['mediq', 'jarvis', 'vital'] },
  // Systems & languages
  { name: 'Python', category: 'languages', usedIn: ['python-arcade'] },
  { name: 'C', category: 'languages', usedIn: ['genomic-parser'] },
  { name: 'C++', category: 'languages' },
  { name: 'Java', category: 'languages', usedIn: ['checkers'] },
  { name: 'C#', category: 'languages' },
  { name: 'SQL', category: 'languages' },
  { name: 'Assembly (68000)', category: 'languages' },
  // Web & cloud
  { name: 'TypeScript', category: 'web', usedIn: ['mediq', 'jarvis', 'vital'] },
  { name: 'JavaScript', category: 'web', usedIn: ['mediq', 'jarvis'] },
  { name: 'React', category: 'web', usedIn: ['mediq', 'jarvis'] },
  { name: 'Node.js', category: 'web', usedIn: ['mediq', 'jarvis'] },
  { name: 'Three.js / GLSL', category: 'web', usedIn: ['jarvis'] },
  { name: 'Web Speech API', category: 'web', usedIn: ['vital'] },
  { name: 'HTML / CSS', category: 'web', usedIn: ['mediq', 'jarvis', 'vital'] },
  // Tools
  { name: 'Git / GitHub', category: 'tools', usedIn: ['mediq', 'jarvis', 'vital', 'genomic-parser', 'checkers', 'python-arcade'] },
  { name: 'Linux', category: 'tools', usedIn: ['genomic-parser'] },
  { name: 'VS Code', category: 'tools' },
  { name: 'Power BI', category: 'tools' },
  { name: 'Power Apps', category: 'tools' },
  { name: 'Power Automate', category: 'tools' },
  { name: 'Excel (Pivot / VLOOKUP)', category: 'tools' },
]

export const certifications: Certification[] = [
  { name: 'AI Fluency for Students', issuer: 'Anthropic', year: '2026', track: 'ai' },
  { name: 'Claude Code 101', issuer: 'Anthropic', year: '2026', track: 'ai' },
  { name: 'Introduction to Agent Skills', issuer: 'Anthropic', year: '2026', track: 'ai' },
  { name: 'Introduction to Subagents', issuer: 'Anthropic', year: '2026', track: 'ai' },
  { name: 'AI Capabilities and Limitations', issuer: 'Anthropic', year: '2026', track: 'ai' },
  { name: "CS50's Introduction to AI with Python", issuer: 'Harvard', year: '2026', track: 'ai' },
  { name: 'Data Science with Python', issuer: 'Harvard', year: '2026', track: 'data' },
  { name: 'Google Data Analytics Professional Certificate', issuer: 'Google', year: '2024', track: 'data' },
]

export const awards = [
  { title: 'Hacktoberfest Hack Day Guelph — 2nd Place', detail: 'M.E.D.I.Q. voice-first clinical assistant', year: '2026' },
  { title: '2× Magna Don Walker Scholarship', detail: 'Awarded 2025 and 2026', year: '2025–26' },
  { title: 'DECA Top 10 Regional Winner', detail: 'Business role-plays', year: '2024' },
  { title: '2× ROPSSAA Gold Medalist', detail: 'Cricket', year: '2022–23' },
  { title: 'Varsity Tennis MVP', detail: 'Most Valuable Player', year: '2024' },
]

export const timeline: TimelineEntry[] = [
  {
    period: '2026',
    title: 'M.E.D.I.Q. — 2nd Place',
    org: 'Hacktoberfest Hack Day Guelph',
    kind: 'hackathon',
    points: ['Co-built a voice-first clinical assistant with human-in-the-loop safeguards on the Claude Agent SDK and MCP.'],
  },
  {
    period: '2026',
    title: 'VITAL OS',
    org: 'Google Developer Groups',
    kind: 'hackathon',
    points: ['Built a hands-free speech-to-speech assistant for emergency rooms on the Groq API.'],
  },
  {
    period: '2025 – 2030',
    title: 'B.Comp. Computer Science Honours (Co-op)',
    org: 'University of Guelph',
    kind: 'education',
    points: ['Specialization in Artificial Intelligence, intended Minor in Statistics.', '2× Magna Don Walker Scholarship.'],
  },
  {
    period: '2024 – 2026',
    title: 'Associate',
    org: 'Canadian Tire',
    kind: 'work',
    points: ['Coordinated with a team of 20+ to meet daily service targets, cutting checkout wait times by ~15%.'],
  },
  {
    period: '2022 – 2024',
    title: 'Tutor',
    org: 'Top Tutors',
    kind: 'work',
    points: ['Gave targeted written and verbal feedback that helped students find weak areas and improve measurably.'],
  },
  {
    period: '2023 – 2025',
    title: 'Lead Volunteer',
    org: 'DECA · Cyril Clark Library',
    kind: 'community',
    points: ['Lead Volunteer for DECA (2025) and Team Lead Volunteer at Cyril Clark Library (2023).'],
  },
]

// Neural-network "model card" in the About section: inputs → hidden → outputs.
export const modelGraph = {
  inputs: ['Statistics', 'Python', 'C / Systems', 'Java / OOP'],
  hidden: ['Data Analysis', 'Agents + MCP', 'Voice I/O', 'Algorithms'],
  outputs: ['Safe AI Agents', 'Voice Interfaces', 'Data Tools'],
}

export const navLinks = [
  { id: 'about', label: 'about' },
  { id: 'projects', label: 'projects' },
  { id: 'experience', label: 'experience' },
  { id: 'skills', label: 'skills' },
  { id: 'contact', label: 'contact' },
]
