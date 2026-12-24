import Link from 'next/link'
import { certifications, honours } from '@/lib/profile'
import type { Shot } from '@/lib/projects'
import { asset } from '@/lib/site'
import { Picture } from '../ui/Picture'

const stagePhoto: Shot = {
  src: '/images/achievements/experience-ventures-stage.webp',
  width: 2000,
  height: 1125,
  alt: 'Four people on a stage at the Experience Ventures Hackathon, one of them speaking into a microphone.',
  caption: 'On stage at the Experience Ventures Hackathon, November 2026.',
}

const teamPhoto: Shot = {
  src: '/images/achievements/hacktoberfest-team.webp',
  width: 1280,
  height: 810,
  alt: 'Four teammates holding up gift cards on either side of a Google Developer Group On Campus, University of Guelph banner.',
  caption: 'With the M.E.D.I.Q. team after coming second at Hacktoberfest Hack Day, October 2026.',
}

export function Recognition() {
  return (
    <section id="recognition" aria-labelledby="recognition-title" className="relative">
      {/* The trophies are in the stadium behind the page, so this part is open to it. */}
      <div className="relative">
        <div data-cue="cups" data-cue-at="0.5" className="relative flex min-h-[92svh] flex-col justify-start lg:justify-center">
          <div aria-hidden="true" className="cups-shade" />
          <div className="frame relative pt-24 pb-16 max-lg:pt-19">
            <h2 id="recognition-title" className="kit text-display">Recognition</h2>
            <ul className="mt-5 max-w-[30rem] list-disc space-y-2 pl-6 text-lead text-white marker:text-electric">
              <li>1st place, Experience Ventures Hackathon, <span className="whitespace-nowrap">November 2026</span></li>
              <li>2nd place, Hacktoberfest Hack Day, <span className="whitespace-nowrap">October 2026</span></li>
            </ul>
          </div>
        </div>
        <div aria-hidden="true" className="cups-end" />
        <span data-cue="cups-out" data-cue-at="0" className="absolute bottom-[-40svh] h-px w-px" />
      </div>
      <div className="ground ground-stand" style={{ '--stand': `url(${asset('/images/stage/stand.webp')})`, '--stand-day': `url(${asset('/images/stage/stand-day.webp')})` } as React.CSSProperties}><div className="frame py-24 lg:py-28">
        <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12 lg:items-center lg:gap-y-20">
          <figure className="lg:col-span-7">
            <Picture shot={stagePhoto} sizes="(min-width: 1024px) 54vw, 92vw" className="h-auto w-full rounded-md" />
            <figcaption className="mt-3 text-[0.9375rem]">{stagePhoto.caption}</figcaption>
          </figure>
          <div className="lg:col-span-5">
            <p aria-hidden="true" className="number">1st</p>
            <h3 className="semi mt-3 text-head">First place</h3>
            <p className="mt-2 text-white">Experience Ventures Hackathon, 2026</p>
            <p className="mt-2">Conestoga College. The win qualified the Vela team for the national event in Calgary.</p>
            <p className="mt-3"><Link href="/work/vela/" className="link">Read about Vela</Link></p>
          </div>
          <figure className="max-lg:mt-6 lg:order-1 lg:col-span-7">
            <Picture shot={teamPhoto} sizes="(min-width: 1024px) 54vw, 92vw" className="h-auto w-full rounded-md" />
            <figcaption className="mt-3 text-[0.9375rem]">{teamPhoto.caption}</figcaption>
          </figure>
          <div className="lg:col-span-5">
            <p aria-hidden="true" className="number">2nd</p>
            <h3 className="semi mt-3 text-head">Second place</h3>
            <p className="mt-2 text-white">Hacktoberfest Hack Day, 2026</p>
            <p className="mt-2">Hosted by Hacktoberfest Guelph and GDG on Campus Guelph, with the M.E.D.I.Q. team.</p>
            <p className="mt-3"><Link href="/work/mediq/" className="link">Read about M.E.D.I.Q.</Link></p>
          </div>
        </div>
        <div className="mt-20 grid gap-x-10 gap-y-16 lg:grid-cols-2">
          <div>
            <h3 className="semi text-head">Awards and scholarships</h3>
            <ul className="mt-6">
              {honours.map((h) => (
                <li key={h.title} className="flex flex-wrap justify-between gap-x-6 border-t border-line py-4">
                  <span><span className="block font-semibold text-white">{h.title}</span>{h.detail}</span>
                  <span>{h.year}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="semi text-head">Certifications</h3>
            <ul className="mt-6">
              {certifications.map((c) => (
                <li key={c.from} className="flex flex-wrap justify-between gap-x-6 border-t border-line py-4">
                  <span className="max-w-[80%]"><span className="block font-semibold text-white">{c.from}</span>{c.items.join(', ')}</span>
                  <span>{c.year}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div></div>
    </section>
  )
}
