/** Who the site is about, and how to reach them. */
export const site = {
  name: 'Gurkirat Singh Ater',
  description:
    'I’m Gurkirat Singh Ater, a Computer Science student at the University of Guelph. I build things with voice, cameras and 3D. See my projects, hackathon wins and resume.',
  email: 'Gurkiratater19@gmail.com',
  github: 'https://github.com/GurkiratA',
  linkedin: 'https://www.linkedin.com/in/gurkirat-singh-ater/',
  resume: '/files/Gurkirat-Singh-Ater-Resume.pdf',
  portrait: '/images/profile/gurkirat-singh-ater-cutout.webp',
  /** Used for link previews and the sitemap. Vercel fills this in; elsewhere set NEXT_PUBLIC_SITE_URL. */
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : ''),
}

/** Prefix a public/ path with the base path the site is served from. */
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH || ''}${path}`

export const nav = [
  { label: 'Work', href: '/#work' },
  { label: 'Experience', href: '/#experience' },
  { label: 'Awards', href: '/#recognition' },
  { label: 'About', href: '/#about' },
  { label: 'Skills', href: '/#skills' },
  { label: 'Contact', href: '/#contact' },
]
