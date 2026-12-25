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
  caption: 'The M.E.D.I.Q. team after we came second at Hacktoberfest Hack Day, October 2026.',
}

const all = certifications.flatMap(({ from, code, until, items }) => items.map((x) => ({ ...x, from, code, until })))
const [top, rest] = [all.filter((x) => x.top), all.filter((x) => !x.top)]

/** The files in public/images/achievements. */
const sizes = { photo: [800, 600], tall: [468, 624], wide: [1200, 675] }

/** The certificate itself, held up by a magnet. A course without one gets a plain card with its code. */
function Certificate({ name, date, href, picture, from, code, until }: (typeof all)[number]) {
  // Anthropic's are whole certificates. The others are badges, and square.
  const [width, height] = from === 'Anthropic' ? [880, 600] : [560, 560]
  return (
    <li className="cert">
      <span className={picture ? 'cert-paper' : 'cert-paper cert-course'}>
        {picture ? <img src={asset(`/images/certificates/${picture}.webp`)} width={width} height={height} alt="" loading="lazy" decoding="async" /> : <span aria-hidden="true">{code}</span>}
      </span>
      <span className="cert-text wiped">
        {href ? <Outbound href={href} className="cert-name">{name}</Outbound> : <span className="cert-name">{name}</span>}
        <span>{from}{code && ', online course'}</span>
        <span>{date}{until && `, valid to ${until}`}</span>
      </span>
    </li>
  )
}

export function Recognition() {
  return (
    <section id="recognition" aria-labelledby="recognition-title" className="relative">
      <div className="frame py-20 lg:py-28">
        <h2 id="recognition-title" className="kit text-title mb-10">Awards</h2>
        <Boards>
          <Tactic className="tactic-pair">
            <figure className="pinned">
              <Picture shot={stagePhoto} sizes="(min-width: 1024px) 52vw, 86vw" />
              <figcaption>{stagePhoto.caption}</figcaption>
            </figure>
            <div className="tactic-text">
              <Play us={[[24, 112], [120, 40], [236, 108]]} them={[[92, 104], [206, 44], [322, 100]]} runs={[[[40, 100], [66, 48], [102, 40]], [[138, 44], [186, 100], [218, 106]], [[250, 96], [300, 40], [392, 44]]]} />
              <div className="wiped">
                <h3 className="semi text-head">First place</h3>
                <p className="mt-2 text-ink">Experience Ventures Hackathon, 2026</p>
                <p className="mt-2">Conestoga College. Winning got the Vela team to nationals in Calgary.</p>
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
                <h3 className="semi text-head">Second place</h3>
                <p className="mt-2 text-ink">Hacktoberfest Hack Day, 2026</p>
                <p className="mt-2">Run by Hacktoberfest Guelph and GDG on Campus Guelph. I was there with the M.E.D.I.Q. team.</p>
                <p className="mt-3"><Link href="/work/mediq/" className="link">Read about M.E.D.I.Q.</Link></p>
              </div>
              <Play us={[[40, 108], [230, 40]]} them={[[142, 92], [322, 58], [386, 38]]} runs={[[[56, 98], [110, 30], [208, 38]], [[244, 54], [262, 116], [392, 104]]]} />
            </div>
          </Tactic>
          <Tactic className="tactic-awards">
            <h3 className="wiped semi w-fit text-head">Awards and scholarships</h3>
            {/* One move, passed from each to the next. */}
            <ol className="passes">
              {honours.map((h, i) => (
                <li key={h.title} style={{ '--i': i } as React.CSSProperties}>
                  <span className="pinned passes-photo" data-shape={h.shape}>
                    <img src={asset(`/images/achievements/${h.picture}.webp`)} width={sizes[h.shape ?? 'photo'][0]} height={sizes[h.shape ?? 'photo'][1]} alt={h.alt} loading="lazy" decoding="async" />
                  </span>
                  {i < honours.length - 1 && (
                    <span aria-hidden="true" className="passes-run">
                      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="passes-line"><path d={i % 2 ? 'M0 0Q92 0 100 100' : 'M0 100Q8 0 100 0'} /></svg>
                      <svg viewBox="-12 -10 14 20" className="run-head"><path d="M-10-8L0 0-10 8" /></svg>
                    </span>
                  )}
                  <p className="wiped">
                    <span className="block">{h.year}</span>
                    <span className="block text-lg font-semibold text-ink">{h.title}</span>
                    <span className="block">{h.detail}</span>
                  </p>
                </li>
              ))}
            </ol>
          </Tactic>
          <Tactic className="tactic-certs">
            <h3 className="wiped semi w-fit text-head">Certificates and courses</h3>
            <ul className="certs certs-top">
              {top.map((x) => <Certificate key={x.name} {...x} />)}
            </ul>
            <details className="more">
              <summary className="btn">Show {rest.length} more</summary>
              <ul className="certs mt-8">{rest.map((x) => <Certificate key={x.name} {...x} />)}</ul>
            </details>
          </Tactic>
        </Boards>
      </div>
    </section>
  )
}
