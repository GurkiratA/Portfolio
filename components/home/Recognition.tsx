import Link from 'next/link'
import { certifications, honours } from '@/lib/profile'
import type { Shot } from '@/lib/projects'
import { asset } from '@/lib/site'
import { Outbound } from '../ui/Outbound'
import { Picture } from '../ui/Picture'
import { Boards } from './Boards'
import { Play, Tactic } from './Tactic'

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

const all = certifications.flatMap(({ from, code, until, items }) => items.map((x) => ({ ...x, from, code, until })))
const [top, rest] = [all.filter((x) => x.top), all.filter((x) => !x.top)]

/** The certificate itself, held up by a magnet. One without a picture is written on the board. */
function Certificate({ name, date, href, picture, from, code, until }: (typeof all)[number]) {
  const paper = picture ? (
    <img src={asset(`/images/certificates/${picture}.webp`)} width={from === 'OpenAI' ? 560 : 880} height={from === 'OpenAI' ? 560 : 600} alt="" loading="lazy" decoding="async" />
  ) : (
    <span aria-hidden="true">{code ?? from}</span>
  )
  return (
    <li className="cert">
      <span className={picture ? 'cert-paper' : 'cert-chalk'}>{paper}</span>
      <span className="cert-text wiped">
        {href ? <Outbound href={href} className="cert-name">{name}</Outbound> : <span className="cert-name">{name}</span>}
        <span>{from}</span>
        <span>{date}{until && `, valid to ${until}`}</span>
      </span>
    </li>
  )
}

/** Chalk drawings for the awards, 48 units square. */
const drawings: Record<string, string> = {
  bat: 'M31 5l5 5-7 8 2 2L14 39c-2 2-5 2-7 0s-2-5 0-7L26 15l2 2 7-8M39 33a5 5 0 1 0 .1 0',
  talk: 'M7 9h27v19H20l-8 7v-7H7zM14 16h13M14 21h8M39 17h3v18h-4v6l-7-6h-8',
  racket: 'M20 5c8 0 13 6 13 13S28 31 20 31 7 25 7 18 12 5 20 5zM28 28l13 14M14 7v22M20 5v26M26 7v22M8 13h24M7 19h26M9 25h22',
  cap: 'M24 10L4 19l20 9 20-9zM12 23v10c4 5 20 5 24 0V23M44 19v13',
}

export function Recognition() {
  return (
    <section id="recognition" aria-labelledby="recognition-title" className="relative">
      {/* The trophies are in the stadium behind the page, so this part is open to it. */}
      <div className="relative">
        <div data-cue="cups" data-cue-at="0.5" className="relative flex min-h-[92svh] flex-col justify-start lg:justify-center">
          <div aria-hidden="true" className="cups-shade" />
          <div className="frame relative pt-24 pb-16 max-lg:pt-19">
            <h2 id="recognition-title" className="kit text-display"><span className="hoard" data-kit="gold">Recognition</span></h2>
            <ul className="panel mt-7 max-w-[30rem] list-disc space-y-2 pl-6 text-lead text-white marker:text-electric">
              <li>1st place, Experience Ventures Hackathon, <span className="whitespace-nowrap">November 2026</span></li>
              <li>2nd place, Hacktoberfest Hack Day, <span className="whitespace-nowrap">October 2026</span></li>
            </ul>
          </div>
        </div>
        <div aria-hidden="true" className="cups-end" />
        <span data-cue="cups-out" data-cue-at="0" className="absolute bottom-[-40svh] h-px w-px" />
      </div>
      <div className="ground ground-stand" style={{ '--stand': `url(${asset('/images/stage/stand.webp')})`, '--stand-day': `url(${asset('/images/stage/stand-day.webp')})` } as React.CSSProperties}><div className="frame py-24 lg:py-28">
        <Boards>
          <Tactic className="tactic-pair">
            <figure className="pinned">
              <Picture shot={stagePhoto} sizes="(min-width: 1024px) 52vw, 86vw" />
              <figcaption>{stagePhoto.caption}</figcaption>
            </figure>
            <div className="tactic-text">
              <Play us={[[24, 112], [120, 40], [236, 108]]} them={[[92, 104], [206, 44], [322, 100]]} runs={[[[40, 100], [66, 48], [102, 40]], [[138, 44], [186, 100], [218, 106]], [[250, 96], [300, 40], [392, 44]]]} />
              <div className="wiped">
                <p aria-hidden="true" className="number">1st</p>
                <h3 className="semi mt-3 text-head">First place</h3>
                <p className="mt-2 text-white">Experience Ventures Hackathon, 2026</p>
                <p className="mt-2">Conestoga College. The win qualified the Vela team for the national event in Calgary.</p>
                <p className="mt-3"><Link href="/work/vela/" className="link">Read about Vela</Link></p>
              </div>
              <Play us={[[30, 40], [176, 112]]} them={[[104, 60], [284, 96], [372, 84]]} runs={[[[48, 42], [100, 112], [156, 114]], [[194, 106], [240, 34], [388, 34]]]} />
            </div>
          </Tactic>
          <Tactic className="tactic-pair tactic-flip">
            <figure className="pinned">
              <Picture shot={teamPhoto} sizes="(min-width: 1024px) 46vw, 86vw" />
              <figcaption>{teamPhoto.caption}</figcaption>
            </figure>
            <div className="tactic-text">
              <Play us={[[24, 44], [150, 108], [300, 52]]} them={[[104, 58], [216, 48], [368, 96]]} runs={[[[42, 48], [70, 112], [130, 110]], [[166, 98], [210, 104], [284, 64]], [[318, 48], [352, 30], [398, 34]]]} />
              <div className="wiped">
                <p aria-hidden="true" className="number">2nd</p>
                <h3 className="semi mt-3 text-head">Second place</h3>
                <p className="mt-2 text-white">Hacktoberfest Hack Day, 2026</p>
                <p className="mt-2">Hosted by Hacktoberfest Guelph and GDG on Campus Guelph, with the M.E.D.I.Q. team.</p>
                <p className="mt-3"><Link href="/work/mediq/" className="link">Read about M.E.D.I.Q.</Link></p>
              </div>
              <Play us={[[40, 108], [230, 40]]} them={[[142, 92], [322, 58], [386, 38]]} runs={[[[56, 98], [110, 30], [208, 38]], [[244, 54], [262, 116], [392, 104]]]} />
            </div>
          </Tactic>
          <Tactic className="tactic-awards">
            <h3 className="wiped semi w-fit text-head">Awards and scholarships</h3>
            {/* Oldest first, passed from one to the next. */}
            <ol className="passes">
              {honours.map((h, i) => (
                <li key={h.title} style={{ '--i': i } as React.CSSProperties}>
                  <svg aria-hidden="true" viewBox="0 0 48 48" className="passes-mark"><path d={drawings[h.mark]} /></svg>
                  {i < honours.length - 1 && (
                    <span aria-hidden="true" className="passes-run">
                      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="passes-line"><path d={i % 2 ? 'M0 0Q45 6 100 100' : 'M0 100Q45 94 100 0'} /></svg>
                      <svg viewBox="-12 -10 14 20" className="run-head"><path d="M-10-8L0 0-10 8" /></svg>
                      <svg viewBox="-10 -10 20 20" className="passes-them"><path d="M-8-8L8 8M8-8L-8 8" /></svg>
                    </span>
                  )}
                  <p className="wiped">
                    <span className="block">{h.year}</span>
                    <span className="block text-lg font-semibold text-white">{h.title}</span>
                    <span className="block">{h.detail}</span>
                  </p>
                </li>
              ))}
            </ol>
          </Tactic>
          <Tactic className="tactic-certs">
            <h3 className="wiped semi w-fit text-head">Certifications</h3>
            <ul className="certs certs-top">
              {top.map((x) => <Certificate key={x.name} {...x} />)}
            </ul>
            <details className="more">
              <summary className="btn">{rest.length} more certificates</summary>
              <ul className="certs mt-8">{rest.map((x) => <Certificate key={x.name} {...x} />)}</ul>
            </details>
          </Tactic>
        </Boards>
      </div></div>
    </section>
  )
}
