import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Page not found', alternates: { canonical: null } }

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} data-cue="hero" className="frame relative z-10 flex min-h-svh flex-col justify-center py-32 outline-none">
      <h1 className="kit max-w-[12ch] text-display"><span className="hoard" data-kit="red">This page isn’t here.</span></h1>
      <p className="note mt-6 max-w-[34rem] text-lead">The address may have changed. All the projects are on the home page.</p>
      <p className="mt-8"><Link href="/#work" className="btn btn-main">View the projects</Link></p>
    </main>
  )
}
