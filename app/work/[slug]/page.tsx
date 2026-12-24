import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Study } from '@/components/case/Study'
import { Outbound } from '@/components/ui/Outbound'
import { projects } from '@/lib/projects'
import { asset, site } from '@/lib/site'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const project = projects.find((x) => x.slug === slug)
  if (!project) return {}
  return {
    title: project.name,
    description: project.summary,
    openGraph: {
      type: 'article',
      siteName: site.name,
      locale: 'en_CA',
      ...(site.url && { url: './' }),
      title: `${project.name} by Gurkirat Singh Ater`,
      description: project.summary,
      // A JPEG in the shape link previews use. Several sites can't show WebP there.
      images: project.cover ? [{ url: asset(`/images/og/${slug}.jpg`), width: 1200, height: 630, alt: project.cover.alt }] : [asset('/images/og.jpg')],
    },
  }
}

export default async function Work({ params }: Props) {
  const { slug } = await params
  const index = projects.findIndex((x) => x.slug === slug)
  const p = projects[index]
  if (!p) notFound()
  const next = projects[(index + 1) % projects.length]!

  return (
    <main id="main" tabIndex={-1} className="relative z-10 outline-none">
      <header data-cue={`${p.slug}-page`} className="relative flex min-h-[88svh] flex-col justify-end pt-[46svh] pb-16 lg:justify-center lg:pt-32">
        <div aria-hidden="true" className="profile-shade" />
        <div className="frame relative"><div className="panel max-w-[40rem]">
          <div className="flex items-end gap-5 lg:gap-7">
            <span aria-hidden="true" className="number">{p.shirt.no}</span>
            <h1 className="kit min-w-0 pb-1 text-display" translate="no">{p.name}</h1>
          </div>
          <p className="mt-5 text-lead text-white">{p.summary}</p>
          {p.award && <p className="mt-5 border-l-2 border-electric pl-4">{p.award}</p>}
          <p className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            {p.links.map((l, i) => <Outbound key={l.href} href={l.href} className={i === 0 ? 'btn btn-main' : 'link'}>{l.label}</Outbound>)}
          </p>
        </div></div>
      </header>

      <div data-cue={`${p.slug}-out`} data-cue-at="0.02" className="relative">
        <Study project={p} />

        <nav aria-label="More projects" className="border-t border-line bg-linear-to-b from-transparent to-midnight">
          <div className="frame flex flex-wrap items-baseline justify-between gap-x-10 gap-y-6 py-16">
            <Link href={`/work/${next.slug}/`} className="group">
              <span className="block">Next project, number {next.shirt.no}</span>
              <span className="kit mt-1 block text-title text-white transition-colors group-hover:text-electric">{next.name}</span>
            </Link>
            <Link href="/#work" className="link">All projects</Link>
          </div>
        </nav>
      </div>
    </main>
  )
}
