import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Outbound } from '@/components/ui/Outbound'
import { asset, site } from '@/lib/site'

const about = 'What this site keeps about its visitors, who sees a message sent from it, and the open-source work it is built with.'

export const metadata: Metadata = {
  title: 'Privacy & credits',
  description: about,
  openGraph: {
    type: 'website',
    siteName: site.name,
    locale: 'en_CA',
    ...(site.url && { url: './' }),
    title: `Privacy & credits | ${site.name}`,
    description: about,
    images: [{ url: asset('/images/link-preview-signature.jpg'), width: 1200, height: 630, alt: site.name }],
  },
}

const parts = [
  { name: 'Next.js', by: '2025 Vercel, Inc.', does: 'Builds and serves the pages', licence: 'MIT', href: 'https://nextjs.org' },
  { name: 'React', by: 'Meta Platforms, Inc. and affiliates', does: 'The interface', licence: 'MIT', href: 'https://react.dev' },
  { name: 'three.js', by: '2010–2026 three.js authors', does: 'The ability card', licence: 'MIT', href: 'https://threejs.org' },
  { name: 'React Three Fiber', by: '2019–2025 Poimandres', does: 'Runs the 3D inside React', licence: 'MIT', href: 'https://github.com/pmndrs/react-three-fiber' },
  { name: 'Tailwind CSS', by: 'Tailwind Labs, Inc.', does: 'Styles', licence: 'MIT', href: 'https://tailwindcss.com' },
  { name: 'Archivo', by: '2020 The Archivo Project Authors', does: 'The typeface', licence: 'SIL Open Font License 1.1', href: 'https://github.com/Omnibus-Type/Archivo' },
  { name: 'Square Peg', by: '1995–2021 The Square Peg Project Authors', does: 'The handwriting on the home page', licence: 'SIL Open Font License 1.1', href: 'https://github.com/googlefonts/square-peg' },
]

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line py-8 *:max-w-[44rem]">
      <h2 className="semi text-head">{title}</h2>
      {children}
    </section>
  )
}

export default function Privacy() {
  const mail = <a href={`mailto:${site.email}`} className="link" translate="no">{site.email}</a>
  return (
    <main id="main" tabIndex={-1} className="relative z-10 outline-none">
      <div className="frame pt-28 pb-16"><div className="paper rounded-[1.5rem] px-6 pt-20 pb-12 text-lg sm:pt-12 sm:px-12 lg:px-16 lg:py-16 leading-relaxed [&_section_p]:mt-4">
        <h1 className="kit max-w-[16ch] text-display">Privacy &amp; credits</h1>
        <p className="mt-6 mb-14 max-w-[40rem] text-lead text-ink">
          This is a personal portfolio. It has no ads, no cookies and no tracking from other companies. It counts how many people visit, and passes on a message if you send one.
        </p>

        <Part title="Who runs it">
          <p>{site.name}, a student at the University of Guelph in Ontario, Canada. Write to {mail} about anything on this page.</p>
        </Part>

        <Part title="What stays in your browser">
          <p>Three small notes, none of them cookies: whether you chose the light or the dark version, that this browser has been counted, and that you’ve seen the intro. The last one goes when you close the tab. Clearing this site’s data in your browser removes them all.</p>
        </Part>

        <Part title="The visitor count">
          <p>The first time you visit, your IP address, browser type and language are turned into a scrambled code with a secret key. The code goes to a database run by Upstash, which only uses it to update an estimate of how many different people have been here. The database can’t list the codes, and I can’t see who visited, where from, or what they looked at.</p>
          <p>This happens without asking you first, because nothing that identifies you is kept.</p>
        </Part>

        <Part title="If you send a message">
          <p>The contact form sends your name, email address and message through Resend, an email service, to my Gmail inbox. Resend may keep a record of the email. The site itself doesn’t store what you wrote. I use it only to reply to you.</p>
          <p>To stop spam, a scrambled code made from your IP address is kept for one hour to count how many messages came from the same place.</p>
          <p>If the form can’t send, it opens your own email app with the message filled in. Nothing is sent until you press send there.</p>
        </Part>

        <Part title="The hosting company">
          <p>The site is hosted by Vercel. Like any web host, its servers handle technical details such as your IP address to deliver the pages and protect them from abuse. Vercel’s own privacy policy covers that.</p>
        </Part>

        <Part title="Links to other sites">
          <p>Links to GitHub, LinkedIn, project demos and certificates take you to sites with their own privacy policies.</p>
        </Part>

        <Part title="Your choices">
          <p>Email me to ask what I hold about you, or to have it corrected or deleted. In practice that means any messages you’ve sent me. I’ll answer within 30 days.</p>
        </Part>

        <Part title="The work shown here">
          <p>Some projects are mine alone, and some were made with a team or for a course. Each project’s page says who built it. M.E.D.I.Q. and J.A.R.V.I.S. both started from the open-source J.A.R.V.I.S. by Aditya Dewaskar.</p>
          <p>Names and logos in photos, screenshots and certificates belong to their owners. None of them is connected with this site or endorses it. Patients in the screenshots are fictional. If something here is yours and you’d like it changed or removed, email me.</p>
          <p>Please ask before copying or reusing the photographs, including to train AI models.</p>
        </Part>

        <Part title="Credits">
          <p>The site is built with this open-source work. The full licences are in <a href={asset('/licenses.txt')} className="link">licenses.txt</a>.</p>
          <ul className="mt-6 max-w-none!">
            {parts.map((x) => (
              <li key={x.name} className="grid gap-x-8 border-t border-line/60 py-4 md:grid-cols-[1.3fr_1.2fr_0.8fr]">
                <span><Outbound href={x.href}>{x.name}</Outbound><span className="block text-[0.9375rem]">© {x.by}</span></span>
                <span className="text-ink max-md:mt-2">{x.does}</span>
                <span>{x.licence}</span>
              </li>
            ))}
          </ul>
        </Part>

        <p className="border-t border-line pt-8">Last updated 25 December 2026.</p>
      </div></div>
    </main>
  )
}
