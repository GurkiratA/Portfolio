// Everything the portfolio says lives in this file. Edit copy, links and
// projects here; `npm run build` turns it into static pages in dist/.
//
// Inline markup allowed in text fields: *emphasis* (rendered in the italic
// serif). Everything else is escaped.

export const person = {
  name: 'Gurkirat Singh Ater',
  firstName: 'Gurkirat',
  lastName: 'Singh Ater',
  initials: 'GA',
  role: 'Computer Science (Co-op) student',
  school: 'University of Guelph',
  location: 'Brampton & Guelph, Ontario',
  email: 'Gurkiratater19@gmail.com',
  // A path under public/. Set to null to hide every resume link.
  resume: 'files/gurkirat-singh-ater-resume.pdf',
  // Set to the deployed site's URL (no trailing slash) for canonical and
  // social-preview tags. Left null, those tags are omitted.
  siteUrl: null,
  // Unique-visitor counter, kept by the free Abacus counting API
  // (abacus.jasoncameron.dev). Each browser is counted once; open the site
  // with ?me to stop counting your own browser. Visits from localhost go to
  // `${key}-dev` so testing never touches the real count. Set to null to
  // remove it.
  visitorCounter: { namespace: 'gurkiratater-portfolio', key: 'visitors' },
  profiles: [
    { label: 'GitHub', display: 'github.com/GurkiratA', href: 'https://github.com/GurkiratA' },
    { label: 'LinkedIn', display: 'linkedin.com/in/gurkiratsinghater', href: 'https://www.linkedin.com/in/gurkiratsinghater' },
  ],
}

const mediqImages = {
  confirm: {
    src: 'images/mediq-confirm.webp',
    width: 1600,
    height: 1000,
    alt: 'M.E.D.I.Q.’s “Save clinician-confirmed visit note” dialog showing the target patient, the source chain, a critical allergy warning, the exact note text and an unticked review checkbox.',
    caption: 'The confirmation gate: target, source, warnings and the exact text, behind a clinician’s review tick.',
  },
  safety: {
    src: 'images/mediq-safety.webp',
    width: 1600,
    height: 1000,
    alt: 'M.E.D.I.Q. visit note screen with a critical safety warning: proposed amoxicillin conflicts with the synthetic patient’s documented severe penicillin allergy.',
    caption: 'A dictated draft proposing amoxicillin trips the allergy screen before anything is saved.',
  },
  report: {
    src: 'images/mediq-report.webp',
    width: 1600,
    height: 1000,
    alt: 'M.E.D.I.Q. floating clinical summary window over the voice assistant: allergy alert, flags for review, latest vitals and active medications for a synthetic patient.',
    caption: 'An AI visit summary floating over the voice assistant: allergies, flags, vitals and medications.',
  },
}

export const hero = {
  headline: 'I build AI agents that listen, act — *and know when to ask a human.*',
  intro:
    'CS Honours Co-op student at the University of Guelph with a focus on Artificial Intelligence, agentic systems and ' +
    'LLM orchestration. I build voice-first clinical tools, autonomous agents on the Claude Agent SDK and MCP, and ' +
    'efficient algorithms in C and Java.',
  figure: mediqImages.report,
  figureLabel: 'Fig. 01 — M.E.D.I.Q.',
  figureNote: '2nd place · Hack Day Guelph',
}

export const about = {
  title: 'Statistics in, *intelligent systems out.*',
  paragraphs: [
    'I’m a Computer Science Honours (Co-op) student at the University of Guelph, with an area of emphasis in Artificial ' +
      'Intelligence and an intended minor in Statistics.',
    'Most of what I build lately is agentic: assistants that wake on a word, listen in real time, call tools through the ' +
      'Model Context Protocol and know when to stop and ask a person. M.E.D.I.Q. took 2nd place at Hacktoberfest Hack Day ' +
      'Guelph because it treated safety as a feature — a default-deny permission gate, mandatory clinician review and an ' +
      'audit trail of every change.',
    'Underneath the agents I like knowing how things work: parsing raw DNA data in C on Linux, enforcing game rules in ' +
      'Java, and the statistics that tell you whether a model’s answer deserves your trust.',
  ],
  glance: [
    ['Studying', 'Bachelor of Computing, Computer Science Honours (Co-op)'],
    ['Area of emphasis', 'Artificial Intelligence'],
    ['Minor', 'Statistics (intended)'],
    ['Based in', 'Brampton & Guelph, Ontario'],
    ['Drawn to', 'Agentic systems, voice interfaces and AI people can safely trust'],
  ],
  principles: [
    {
      title: 'Keep a human in the loop.',
      body: 'M.E.D.I.Q.’s agent can draft a visit note, but nothing reaches the record until a clinician reviews the exact text.',
    },
    {
      title: 'Close every door by default.',
      body: 'Both M.E.D.I.Q. and J.A.R.V.I.S. run their tools behind a default-deny permission gate: a tool runs only when a rule allows it.',
    },
    {
      title: 'Learn the layer underneath.',
      body: 'Parsing DNA datasets in C and validating every checkers move in Java is where the habits behind the agents come from.',
    },
  ],
}

// Projects render in this order. `layout` picks the composition on the home
// page: 'feature' (large, full width), 'dark' (complementary split on a dark
// band) or 'brief' (compact). `theme` picks the project's accent colours
// (defined in src/styles.css). Projects without screenshots (`gallery: []`)
// show a system diagram drawn from `approach.steps` instead. Every project
// also gets its own case-study page at <slug>.html.
export const projects = [
  {
    slug: 'mediq',
    theme: 'clinical',
    layout: 'dark',
    title: 'M.E.D.I.Q.',
    kind: 'Hackathon · Clinical AI',
    year: '2026',
    context: 'Co-built with a team at Hacktoberfest Hack Day Guelph.',
    award: { place: '2nd Place', event: 'Hacktoberfest Hack Day Guelph, 2026' },
    summary:
      'A voice-first clinical assistant: wake word, voice authentication, dictated SOAP notes and AI visit summaries — ' +
      'built so the AI can draft, but *never commit without a clinician.*',
    problem:
      'Clinicians lose time to charting and to hunting through records, and in some settings they can’t touch a keyboard ' +
      'at all. An assistant that helps there has to be easy to drive by voice or gesture — and it must never be the one ' +
      'that decides what goes into a patient’s record.',
    role:
      'A team hackathon project. Alongside co-building the assistant, I designed its human-in-the-loop safeguards on the ' +
      'Claude Agent SDK and MCP: the default-deny permission gate, role-based access, mandatory clinician review and a ' +
      'full audit trail of every change.',
    approach: {
      text:
        'Voice, camera and the AI agent can move around the app and prepare a draft. Every tool the agent reaches through ' +
        'MCP is closed until a rule opens it, and every write — a note, a summary, a change to the record — waits for a ' +
        'clinician to review the exact text, then lands in the audit trail.',
      steps: [
        ['Wake', 'Wake word + voice auth'],
        ['Listen', 'Dictated SOAP notes'],
        ['Reason', 'Claude Agent SDK'],
        ['Gate', 'Default-deny MCP tools'],
        ['Confirm', 'Clinician review + audit'],
      ],
    },
    features: [
      ['Wake word & voice authentication', 'Hands-free activation that only responds to an authenticated clinician’s voice.'],
      ['Dictated SOAP notes', 'Notes spoken during the visit are structured into Subjective, Objective, Assessment and Plan.'],
      ['AI visit summaries & screening', 'Generated summaries with drug-interaction and allergy screening flagged before anything is saved.'],
      ['Camera gesture control', 'Navigate and handle reports without touching a keyboard or screen.'],
    ],
    decisions: [
      ['Default-deny, always.', 'The agent’s MCP tools start closed. A tool runs only when a rule for that role allows it.'],
      ['A clinician signs off on every change.', 'AI output, voice commands and gestures can prepare a draft, but saving needs a person to review the exact text.'],
      ['Every change leaves a trail.', 'Each write is recorded with who approved it and where it came from, so it can be audited later.'],
    ],
    gate: [
      ['Input', 'Wake word + voice', 'only an authenticated clinician'],
      ['Input', 'Camera gestures', 'hands-free navigation'],
      ['Input', 'Claude Agent SDK', 'drafts, summaries, screening'],
      ['Can do', 'Navigate · summarise · prepare a draft', 'MCP tools are default-deny; nothing is written yet'],
      ['Human step', 'Clinician reviews the exact text', 'role-based access, review required'],
      ['Then', 'Saved to the synthetic record', 'with a full audit trail'],
    ],
    quote: 'AI output, voice commands and gestures cannot confirm on their own.',
    quoteSource: 'M.E.D.I.Q.’s confirmation dialog',
    limits: 'A hackathon prototype on synthetic patient data — not a medical device.',
    stack: ['React', 'TypeScript', 'Node.js', 'Claude Agent SDK', 'Model Context Protocol'],
    gallery: [mediqImages.confirm, mediqImages.safety, mediqImages.report],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/GurkiratA/MEDIQ' }],
  },
  {
    slug: 'jarvis',
    theme: 'agent',
    layout: 'feature',
    title: 'J.A.R.V.I.S.',
    kind: 'Voice-controlled AI assistant',
    year: '2026',
    summary:
      'A browser voice assistant with an Iron Man-inspired holographic interface, a real-time voice pipeline and ' +
      'a headless Claude Agent SDK as its brain — *you can interrupt it mid-sentence.*',
    problem:
      'Most voice assistants make you wait: they talk until they finish, and anything they can do is decided by a ' +
      'vendor. I wanted an assistant that runs in the browser, hears its wake word locally, stops the moment you speak ' +
      'over it, and reaches real tools — without being able to reach anything it shouldn’t.',
    approach: {
      text:
        'The browser holds the interface and the microphone. A local wake-word detector starts each turn; a Node.js ' +
        'bridge runs the Claude Agent SDK headlessly as the reasoning engine and orchestrates tool calls across several ' +
        'MCP servers, each behind a default-deny permission gate. Replies drive a Three.js scene with custom GLSL shaders.',
      steps: [
        ['Listen', 'Local wake-word detection'],
        ['Stream', 'Real-time voice pipeline'],
        ['Reason', 'Headless Claude Agent SDK'],
        ['Act', 'Multi-MCP tool calls'],
        ['Render', 'Three.js + GLSL hologram'],
      ],
    },
    features: [
      ['Holographic interface', 'An Iron Man-inspired HUD built with React, Three.js and custom GLSL shaders.'],
      ['Real-time voice with barge-in', 'Local wake-word detection starts a turn, and speaking over the assistant interrupts it immediately.'],
      ['Headless agent bridge', 'A Node.js bridge runs the Claude Agent SDK without a UI and streams its reasoning back to the browser.'],
      ['Multi-MCP orchestration', 'Tool use is coordinated across multiple MCP servers from one conversation.'],
    ],
    decisions: [
      ['Wake word on the device.', 'Detection runs locally, so the assistant isn’t streaming every word it hears.'],
      ['Default-deny tools.', 'Every MCP tool is closed until a permission rule opens it.'],
      ['Guard the proxy.', 'Media is fetched through an SSRF-guarded proxy, so a tool can’t be pointed at internal addresses.'],
    ],
    diagramNote: 'Voice pipeline · default-deny',
    stack: ['React', 'TypeScript', 'Node.js', 'Three.js', 'GLSL', 'Claude Agent SDK', 'Model Context Protocol'],
    gallery: [],
    links: [{ label: 'More on GitHub', href: 'https://github.com/GurkiratA' }],
  },
  {
    slug: 'vital-os',
    theme: 'voice',
    layout: 'brief',
    title: 'VITAL OS',
    kind: 'GDG hackathon · Voice AI',
    year: '2026',
    context: 'Built for a Google Developer Groups hackathon.',
    summary:
      'A hands-free, voice-activated AI web app for the emergency room. Surgeons ask for patient records and surgical ' +
      'notes *out loud, without breaking sterility.*',
    problem:
      'In surgery, hands are scrubbed and attention is on the patient. Looking something up in a record means stopping ' +
      'or asking someone else. VITAL OS lets the surgeon simply ask, and hear the answer.',
    approach: {
      text:
        'Speech is recognised in the browser, sent with retrieved record context to a Groq-hosted language model for a ' +
        'low-latency answer, and spoken straight back — a real-time speech-to-speech loop inside a J.A.R.V.I.S.-inspired ' +
        'interface designed to reduce cognitive load.',
      steps: [
        ['Hear', 'Speech recognition'],
        ['Retrieve', 'Patient records + notes'],
        ['Answer', 'Groq LLM'],
        ['Speak', 'Speech synthesis'],
      ],
    },
    features: [
      ['Speech-to-speech', 'Ask a question aloud and hear the answer, with no screen or keyboard involved.'],
      ['Record retrieval', 'Patient records and surgical notes are pulled in as context for each answer.'],
      ['Low latency', 'Groq’s fast inference keeps the conversation close to real time.'],
    ],
    stack: ['TypeScript', 'Groq API', 'Web Speech API'],
    gallery: [],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/GurkiratA/VITAL' }],
  },
  {
    slug: 'genomic-parser',
    theme: 'systems',
    layout: 'brief',
    title: 'Genomic Data Parser',
    kind: 'Systems · C on Linux',
    year: '2025',
    context: 'Academic project, University of Guelph.',
    summary: 'A C tool that turns raw DNA sequence CSVs into *validated, structured summaries.*',
    problem:
      'Raw genomic datasets arrive as large CSV files with inconsistent rows and invalid bases. Before any analysis, the ' +
      'data has to be read reliably, checked, and reduced to something a person can use.',
    approach: {
      text:
        'Written in C in a Linux environment. The tool reads the CSV, validates each sequence, runs pattern analysis ' +
        'across the dataset and writes structured summaries, keeping memory use tight on large files.',
      steps: [
        ['Read', 'Raw CSV input'],
        ['Validate', 'Sequence checks'],
        ['Analyse', 'Pattern detection'],
        ['Summarise', 'Structured report'],
      ],
    },
    features: [
      ['Extraction', 'Parses DNA sequence datasets directly from raw CSV files.'],
      ['Validation', 'Checks sequences and rows before they reach the analysis.'],
      ['Summaries', 'Pattern analysis condensed into structured, readable output.'],
    ],
    stack: ['C', 'Linux'],
    gallery: [],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/GurkiratA/Genomic-Data-Parser-DNA-CSV-Analysis-Tool' }],
  },
  {
    slug: 'checkers',
    theme: 'logic',
    layout: 'brief',
    title: 'Java Checkers',
    kind: 'Game · Java GUI',
    year: '2025',
    summary: 'A two-player checkers game in Java with *every move checked against the rules* as it’s made.',
    problem:
      'Checkers looks simple until you write it: forced jumps, multi-jumps, kinging and edge cases all have to be ' +
      'enforced consistently, and the board on screen must never disagree with the game state.',
    approach: {
      text:
        'One game-state model drives everything. Input is validated against the rules before the state changes, and the ' +
        'Swing interface redraws from that state, so the board, the turn and the rules stay in step.',
      steps: [
        ['Input', 'Click a piece and a square'],
        ['Validate', 'Rule enforcement'],
        ['Update', 'Game state + kinging'],
        ['Redraw', 'Swing GUI'],
      ],
    },
    features: [
      ['Real-time move validation', 'Illegal moves are rejected the moment they’re attempted, including jump rules.'],
      ['Kinging & state tracking', 'Pieces are promoted and the game state is tracked through every turn.'],
      ['Edge cases handled', 'Structured input handling keeps the UI consistent through unusual sequences of moves.'],
    ],
    stack: ['Java', 'Swing', 'Object-oriented design'],
    gallery: [],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/GurkiratA/Java-Checkers-Game' }],
  },
]

// Each skill names where it was used: project slugs, or one of the labels in
// `sources` below. Leave the list empty when there's no single place to point to.
export const sources = { course: 'Coursework', self: 'Self-taught projects', cert: 'Certifications' }

export const skills = [
  {
    group: 'Languages',
    items: [
      ['Python', ['self', 'cert']],
      ['TypeScript', ['mediq', 'jarvis', 'vital-os']],
      ['JavaScript', ['mediq', 'jarvis']],
      ['C', ['genomic-parser']],
      ['Java', ['checkers']],
      ['HTML & CSS', ['mediq', 'jarvis', 'vital-os']],
      ['C++', []],
      ['C#', []],
      ['SQL', []],
    ],
  },
  {
    group: 'AI & agentic tech',
    items: [
      ['Claude Agent SDK', ['mediq', 'jarvis']],
      ['Model Context Protocol (MCP)', ['mediq', 'jarvis']],
      ['Groq API', ['vital-os']],
      ['Three.js & GLSL', ['jarvis']],
      ['Voice pipelines', ['mediq', 'jarvis', 'vital-os']],
      ['Data cleaning & analytics', ['genomic-parser', 'cert']],
    ],
  },
  {
    group: 'Web & runtime',
    items: [
      ['React', ['mediq', 'jarvis']],
      ['Node.js', ['mediq', 'jarvis']],
      ['Web Speech API', ['vital-os']],
    ],
  },
  {
    group: 'Tools & platforms',
    items: [
      ['Linux', ['genomic-parser']],
      ['Git & GitHub', ['mediq', 'jarvis', 'vital-os', 'genomic-parser', 'checkers']],
      ['VS Code', []],
      ['Power Platform (Power BI, Apps, Automate)', []],
      ['Excel (pivot tables, VLOOKUP)', []],
    ],
  },
]

export const education = {
  school: 'University of Guelph',
  degree: 'Bachelor of Computing, Computer Science Honours (Co-op)',
  dates: '2025 – 2030',
  details: [
    ['GPA', '3.0 / 4.0 · 80%'],
    ['Area of emphasis', 'Artificial Intelligence'],
    ['Minor', 'Statistics (intended)'],
    ['Scholarship', '2× Magna Don Walker Scholarship'],
  ],
}

export const certifications = [
  { name: 'AI Fluency for Students', issuer: 'Anthropic', year: '2026' },
  { name: 'Claude Code 101', issuer: 'Anthropic', year: '2026' },
  { name: 'CS50’s Introduction to AI with Python', issuer: 'Harvard', year: '2026' },
  { name: 'Data Science with Python', issuer: 'Harvard', year: '2026' },
  { name: 'Google Data Analytics Professional Certificate', issuer: 'Google', year: '2024' },
]

// A short, verified record. Add hackathons, roles or awards here as they happen.
export const record = [
  { year: '2026', title: 'M.E.D.I.Q.', detail: '2nd Place — Hacktoberfest Hack Day Guelph', tag: 'Hackathon · 2nd', project: 'mediq' },
  { year: '2026', title: 'VITAL OS', detail: 'Voice AI for the emergency room — Google Developer Groups', tag: 'Hackathon', project: 'vital-os' },
  { year: '2026', title: 'J.A.R.V.I.S.', detail: 'Voice assistant on a headless Claude Agent SDK', tag: 'Project', project: 'jarvis' },
  { year: '2025', title: 'Genomic Data Parser', detail: 'DNA CSV analysis in C on Linux', tag: 'Academic', project: 'genomic-parser' },
  { year: '2025', title: 'Java Checkers', detail: 'GUI checkers with real-time rule validation', tag: 'Project', project: 'checkers' },
]

export const contact = {
  title: 'Hiring for an AI or software co-op, or want to talk agents? *Write to me.*',
  lede: 'Send a message with the form, or email me directly. My code is on GitHub.',
  // Messages from the contact form are delivered to person.email by
  // FormSubmit (formsubmit.co), a free form-to-email service with no account.
  // The first message ever sent triggers an activation email to that address;
  // click its link once and every message after arrives normally. Set to
  // false to remove the form.
  form: true,
  subject: 'New message from your portfolio',
}
