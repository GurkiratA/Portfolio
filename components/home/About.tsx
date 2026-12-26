import { profile } from '@/lib/profile'
import { Skills } from './Skills'

export function About() {
  return (
    <div className="frame pt-16 pb-20 lg:pt-20 lg:pb-28">
      <section id="about" aria-labelledby="about-title" className="grid gap-x-16 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="about-title" className="kit text-title">About me</h2>
          <p className="semi mt-6 text-head leading-snug text-ink">Vela, M.E.D.I.Q. and VITAL OS all came out of hackathons. I’ve learned a lot from building things quickly with other people.</p>
          <p className="mt-5 text-lead text-ink">When I’m not coding I play soccer, basketball and cricket.</p>
        </div>
        <dl className="profile lg:col-span-7">
          {profile.map(([what, main, more]) => (
            <div key={what}>
              <dt>{what}</dt>
              <dd>{main}{more && <span>{more}</span>}</dd>
            </div>
          ))}
        </dl>
      </section>
      <Skills />
    </div>
  )
}
