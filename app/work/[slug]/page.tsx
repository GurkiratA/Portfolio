import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Study } from '@/components/case/Study'
import { Kit } from '@/components/home/Kit'
import { Outbound } from '@/components/ui/Outbound'
import { backing, fit, Picture } from '@/components/ui/Picture'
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
      images: project.cover ? [{ url: asset(`/images/og/${slug}.jpg`), width: 1200, height: 630, alt: project.cover.alt }] : [asset('/images/link-preview-signature.jpg')],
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
      <header className="frame grid items-center gap-x-14 gap-y-10 pt-28 pb-16 lg:grid-cols-12 lg:pt-32 lg:pb-20">
        <div className={p.cover ? 'lg:col-span-5' : 'lg:col-span-8'}>
          <p><Link href="/#work" className="link inline-flex min-h-11 items-center">All projects</Link></p>
          <h1 className="kit mt-2 text-display" translate="no">{p.name}</h1>
          <p className="mt-5 text-lead text-ink">{p.summary}</p>
          {p.award && <p className="mt-4 font-semibold text-accent">{p.award}</p>}
          <p className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
            {p.links.map((l, i) => <Outbound key={l.href} href={l.href} className={i === 0 ? 'btn btn-main' : 'link'}>{l.label}</Outbound>)}
          </p>
        </div>
        {p.cover
          ? <div className={`aspect-[16/10] overflow-hidden rounded-xl lg:col-span-7 ${backing(p.cover)}`}><Picture shot={p.cover} eager sizes="(min-width: 1344px) 700px, (min-width: 1024px) 54vw, 92vw" className={`h-full w-full ${fit(p.cover)}`} /></div>
          : <div className="hidden max-w-[16rem] justify-self-center lg:col-span-4 lg:block lg:w-full"><Kit slug={p.slug} back={p.shirt.back} no={p.shirt.no} /></div>}
      </header>

      <Study project={p} />

      <nav aria-label="More projects" className="frame flex items-center gap-6 py-14">
        <Link href={`/work/${next.slug}/`} className="group flex items-center gap-6">
          <span className="block w-24 shrink-0 lg:w-28"><Kit slug={next.slug} back={next.shirt.back} no={next.shirt.no} /></span>
          <span>
            <span className="block">Next project</span>
            <span className="kit mt-1 block text-title text-ink group-hover:text-accent" translate="no">{next.name}</span>
          </span>
        </Link>
      </nav>
    </main>
  )
}
