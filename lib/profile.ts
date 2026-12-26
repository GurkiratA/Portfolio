/** Experience, skills and recognition. Sources are listed in docs/CONTENT.md. */

export type Kind = 'Work' | 'Hackathons' | 'Community' | 'Sport'

type Entry = {
  year: number
  when: string
  title: string
  org: string
  kind: Kind
  points: string[]
  skills?: string[]
  href?: string
}

/** Newest first. */
export const timeline: Entry[] = [
  {
    year: 2027,
    when: 'Starting January 2027',
    title: 'Junior Technical Analyst (Co-op)',
    org: 'Ontario Public Service, Ministry of Public and Business Service Delivery and Procurement',
    kind: 'Work',
    points: [
      'A four-month co-op with the Digital Solutions Branch. I’ll be helping with their web and mainframe apps: looking into problems, reproducing them and following them through to a fix.',
      'I’ll also help write change requests and gather requirements.',
    ],
    skills: ['Incident analysis', 'Requirements', 'Change management'],
  },
  {
    year: 2026,
    when: 'November 2026',
    title: 'First place, with Vela',
    org: 'Experience Ventures Hackathon, Conestoga College',
    kind: 'Hackathons',
    points: ['Four of us built an app and a printed card for mothers who’ve just come home from the hospital. The win got us to nationals in Calgary.'],
    skills: ['React', 'TypeScript', 'Healthcare design'],
    href: '/work/vela/',
  },
  {
    year: 2026,
    when: 'October 2026',
    title: 'Second place, with M.E.D.I.Q.',
    org: 'Hacktoberfest Hack Day, Hacktoberfest Guelph and GDG on Campus Guelph',
    kind: 'Hackathons',
    points: ['Four of us built a hospital assistant you talk to. I designed the part where a clinician has to approve every change.'],
    skills: ['AI safety design', 'Access control', 'Voice interfaces'],
    href: '/work/mediq/',
  },
  {
    year: 2026,
    when: '2026',
    title: 'Member',
    org: 'Guelph Cricket Team, Punjabi Sikh Association and Guelph Punjabi Association',
    kind: 'Community',
    points: ['I play cricket and I’m in two cultural clubs at the University of Guelph.'],
  },
  {
    year: 2025,
    when: '2025',
    title: 'Lead Volunteer',
    org: 'DECA',
    kind: 'Community',
    points: ['I led volunteers a year after I placed in the regional top ten as a competitor.'],
    skills: ['Leadership', 'Coordination'],
  },
  {
    year: 2024,
    when: '2024 to 2026',
    title: 'Associate',
    org: 'Canadian Tire',
    kind: 'Work',
    points: ['I worked on a team of more than 20 people with service targets to hit every day.', 'I helped cut checkout wait times by about 15%.'],
    skills: ['Teamwork', 'Customer service', 'Working under pressure'],
  },
  {
    year: 2024,
    when: '2024',
    title: 'Varsity Tennis MVP',
    org: 'High school varsity',
    kind: 'Sport',
    points: ['I was named most valuable player on the varsity team.'],
  },
  {
    year: 2023,
    when: '2023',
    title: 'Team Lead Volunteer',
    org: 'Cyril Clark Library',
    kind: 'Community',
    points: ['I led a team of volunteers at the library.'],
    skills: ['Leadership', 'Community service'],
  },
  {
    year: 2022,
    when: '2022 to 2024',
    title: 'Tutor',
    org: 'Top Tutors',
    kind: 'Work',
    points: ['I tutored students and gave them written and spoken feedback on what to work on next.'],
    skills: ['Teaching', 'Clear feedback'],
  },
  {
    year: 2022,
    when: '2022 and 2023',
    title: 'ROPSSAA cricket gold medallist, twice',
    org: 'Region of Peel Secondary School Athletic Association',
    kind: 'Sport',
    points: ['We won the regional gold two years in a row.'],
  },
]

/** About me, the way a player's page would put it: the label, the answer and a line of detail. */
export const profile: [string, string, string?][] = [
  ['Club', 'University of Guelph', '2025 to 2030'],
  ['Position', 'Computer Science, specializing in AI', 'Bachelor of Computing (Honours, Co-op)'],
  ['Next match', 'Ontario Public Service', 'Technical analyst co-op, starting January 2027'],
  ['Also plays for', 'Guelph Cricket Team'],
  ['Off the pitch', 'Punjabi Sikh Association and Guelph Punjabi Association'],
]

export type Skill = { name: string; used: string[]; note?: string }

/** `used` holds project slugs. Every skill names a project or a credential. */
export const skills: { id: string; group: string; items: Skill[] }[] = [
  {
    id: 'languages',
    group: 'Languages',
    items: [
      { name: 'TypeScript', used: ['vela', 'mediq', 'holohand', 'jarvis', 'vital'] },
      { name: 'JavaScript', used: ['mediq', 'jarvis'] },
      { name: 'Python', used: [], note: 'Harvard’s CS50 AI course' },
      { name: 'C', used: ['genomic-parser'] },
      { name: 'Java', used: ['checkers'] },
      { name: 'HTML and CSS', used: ['vela', 'mediq', 'holohand', 'jarvis', 'vital'] },
      { name: 'GLSL', used: ['holohand', 'mediq', 'jarvis'] },
      { name: 'SQL', used: [], note: 'Google Data Analytics certificate' },
    ],
  },
  {
    id: 'ai',
    group: 'AI and computer vision',
    items: [
      { name: 'Claude Agent SDK', used: ['mediq', 'jarvis'] },
      { name: 'Model Context Protocol', used: ['mediq', 'jarvis'] },
      { name: 'MediaPipe', used: ['holohand', 'mediq'] },
      { name: 'Object recognition', used: ['holohand'] },
      { name: 'Speaker verification', used: ['jarvis', 'mediq'] },
      { name: 'Human-in-the-loop design', used: ['mediq', 'vela', 'jarvis'] },
    ],
  },
  {
    id: 'web',
    group: 'Web and 3D',
    items: [
      { name: 'React', used: ['vela', 'mediq', 'holohand', 'jarvis', 'vital'] },
      { name: 'Next.js', used: ['vital'], note: 'And this site' },
      { name: 'Three.js', used: ['holohand', 'mediq', 'jarvis'], note: 'And this site' },
      { name: 'React Three Fiber', used: ['holohand'], note: 'And this site' },
      { name: 'Tailwind CSS', used: ['vela', 'vital'], note: 'And this site' },
      { name: 'Node.js', used: ['mediq', 'jarvis', 'holohand'] },
      { name: 'Express', used: ['holohand'] },
    ],
  },
  {
    id: 'tools',
    group: 'Tools and practice',
    items: [
      { name: 'Git and GitHub', used: ['vela', 'mediq', 'holohand', 'jarvis', 'genomic-parser', 'checkers'] },
      { name: 'Automated testing', used: ['vela', 'holohand'] },
      { name: 'Linux', used: ['genomic-parser'] },
      { name: 'Object-oriented design', used: ['checkers'] },
      { name: 'Excel and data cleaning', used: [], note: 'Google Data Analytics certificate' },
    ],
  },
]

/** Oldest first. Pictures are in public/images/achievements, 4:3 unless a `shape` is given. */
export const honours: { title: string; detail: string; year: string; picture: string; alt: string; shape?: 'tall' | 'wide' }[] = [
  { title: 'ROPSSAA cricket gold', detail: 'Two regional titles', year: '2022 and 2023', picture: 'ropssaa-cricket-medal', alt: 'A gold ROPSSAA medal with a maple leaf, on a red ribbon.' },
  { title: 'DECA regional top ten', detail: 'Business role-plays', year: '2024', picture: 'deca', alt: 'Tall letters with light bulbs in them that spell DECA CA, with a red maple leaf between the words.' },
  { title: 'Athletic Achievement Award', detail: 'High school', year: '2025', shape: 'tall', picture: 'athletic-award-medal', alt: 'Gurkirat smiling and holding up a medal on a red ribbon, in front of balloons.' },
  { title: 'Magna Don Walker Scholarship', detail: 'Awarded twice', year: '2025 and 2026', shape: 'wide', picture: 'don-walker-scholarship', alt: 'A Magna slide that says 2025 Don Walker Scholarship Recipient, with a portrait of Gurkirat in a blue graduation gown.' },
]

type Certificate = { name: string; date: string; href?: string; picture?: string; top?: true }

/**
 * `href` is the issuer's own page for the certificate, and `picture` its picture from there, in public/images/certificates. The `top` ones, one from each issuer, are always on show.
 * With a `code` it is a course that was taken without a certificate, and the site says so.
 */
export const certifications: { from: string; code?: string; until?: string; items: Certificate[] }[] = [
  {
    from: 'Anthropic',
    items: [
      { name: 'Build an MCP server', date: 'Dec 2026', top: true, picture: 'build-an-mcp-server', href: 'https://academy.claude.com/verify/5b595324b7f657d0e6b5a196bf2d6a62' },
      { name: 'Model Context Protocol: Advanced topics', date: 'Dec 2026', picture: 'model-context-protocol-advanced-topics', href: 'https://academy.claude.com/verify/62ca23bb6ef8d897e31f58fcc9510bea' },
      { name: 'Introduction to Model Context Protocol', date: 'Dec 2026', picture: 'introduction-to-model-context-protocol', href: 'https://academy.claude.com/verify/da56f5466c68eafbf11d01d2943db96f' },
      { name: 'Tool use with the Messages API', date: 'Dec 2026', picture: 'tool-use-with-the-messages-api', href: 'https://academy.claude.com/verify/8476f00ffd53e2bf69bba02ef2820a39' },
      { name: 'Claude Code in action', date: 'Dec 2026', picture: 'claude-code-in-action', href: 'https://academy.claude.com/verify/ef786fc70a338bc50cc3820d8c21a29d' },
      { name: 'Claude 101', date: 'Dec 2026', picture: 'claude-101', href: 'https://academy.claude.com/verify/532f924b69b13b14d547a2555a8fed4a' },
      { name: 'AI Fluency: Framework and foundations', date: 'Dec 2026', picture: 'ai-fluency-framework-and-foundations', href: 'https://academy.claude.com/verify/a5ce12adcc472c2bf4395073173b749a' },
      { name: 'Introduction to subagents', date: 'May 2026', picture: 'introduction-to-subagents', href: 'https://academy.claude.com/verify/c3d10ba9c56617a05adf42242fa8b232' },
      { name: 'Introduction to agent skills', date: 'May 2026', picture: 'introduction-to-agent-skills', href: 'https://academy.claude.com/verify/00f55e5ff94cb5c612e8cedeeedaa952' },
      { name: 'Claude Code 101', date: 'May 2026', picture: 'claude-code-101', href: 'https://academy.claude.com/verify/a1c9f6c05cc3a4e6c23478cd1b7ee27f' },
      { name: 'AI capabilities and limitations', date: 'May 2026', picture: 'ai-capabilities-and-limitations', href: 'https://academy.claude.com/verify/a894c542c549ee0f198ad7e99141bdca' },
      { name: 'AI Fluency for Students', date: 'May 2026', picture: 'ai-fluency-for-students', href: 'https://academy.claude.com/verify/9423b5ac651f099824ea984ab0f2a477' },
    ],
  },
  {
    from: 'OpenAI',
    until: 'June 2027',
    items: [
      { name: 'Agents and Workflows', date: 'Dec 2026', top: true, picture: 'agents-and-workflows', href: 'https://oaiacademy.credential.net/dcc8c816-9a15-4ed8-8291-ca18d88fe867' },
      { name: 'Applied AI Foundations', date: 'Dec 2026', picture: 'applied-ai-foundations', href: 'https://oaiacademy.credential.net/2b1030ec-a218-420c-b6d3-1e2af28a10bb' },
      { name: 'AI Foundations', date: 'Dec 2026', picture: 'ai-foundations', href: 'https://oaiacademy.credential.net/137f15e6-f3e2-4742-9282-bd9a811051bf' },
    ],
  },
  {
    from: 'Harvard University',
    code: 'CS50',
    items: [
      { name: 'Introduction to Artificial Intelligence with Python', date: 'Apr 2026', top: true },
      { name: 'Introduction to Data Science', date: 'Apr 2026' },
    ],
  },
  { from: 'Google', items: [{ name: 'Data Analytics', date: 'May 2024', top: true, picture: 'data-analytics' }] },
]

/**
 * The trading card behind the portrait. One rule sets every rating: a stat starts at 80
 * and gains 3 for every project on this site that uses it. The overall is the average.
 * The rule is printed on the back, so change both together.
 */
export const card = {
  position: 'DEV',
  stats: [
    { short: 'WEB', name: 'Web development', used: ['vela', 'mediq', 'holohand', 'jarvis', 'vital'] },
    { short: 'AI', name: 'AI systems', used: ['mediq', 'holohand', 'jarvis', 'vital'] },
    { short: 'VISION', name: 'Computer vision', used: ['vela', 'mediq', 'holohand'] },
    { short: '3D', name: '3D graphics', used: ['mediq', 'holohand', 'jarvis'] },
    { short: 'VOICE', name: 'Voice interfaces', used: ['mediq', 'jarvis', 'vital'] },
    { short: 'CORE', name: 'C and Java', used: ['genomic-parser', 'checkers'] },
  ],
  rule: ['Each stat starts at 80 and gains 3 for every', 'project that uses it. The overall is the average.'],
  foot: 'U of Guelph, class of 2030',
  /** On the back. A mark is a hackathon placing. */
  moves: [
    { name: 'Measure', text: 'Vela sizes a warning sign from one photo.', mark: '1st' },
    { name: 'Ask First', text: 'M.E.D.I.Q. can’t save until a clinician agrees.', mark: '2nd' },
    { name: 'Open Hand', text: 'HoloHand pulls a hologram apart by gesture.', mark: '' },
    { name: 'Voice Lock', text: 'J.A.R.V.I.S. ignores voices it doesn’t know.', mark: '' },
  ],
}
export const score = (projects: number) => Math.min(99, 80 + 3 * projects)
export const overall = Math.round(card.stats.reduce((sum, s) => sum + score(s.used.length), 0) / card.stats.length)
