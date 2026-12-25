import { skills } from '@/lib/profile'

export function About() {
  return (
    <section className="frame grid gap-x-16 gap-y-14 pt-16 pb-20 lg:grid-cols-12 lg:pt-20 lg:pb-28">
      <section id="about" aria-labelledby="about-title" className="lg:col-span-5">
        <h2 id="about-title" className="kit text-title">About me</h2>
        <div className="mt-6 space-y-4 text-lead text-ink">
          <p>I’m studying Computer Science (Honours, Co-op) at the University of Guelph and specializing in AI. I started in 2025 and graduate in 2030.</p>
          <p>Vela, M.E.D.I.Q. and VITAL OS all came out of hackathons. I’ve learned a lot from building things quickly with other people.</p>
          <p>When I’m not coding I play soccer, basketball and cricket. I’m also part of the Punjabi and Sikh student clubs at Guelph.</p>
        </div>
      </section>
      <section id="skills" aria-labelledby="skills-title" className="lg:col-span-7">
        <h2 id="skills-title" className="kit text-title">Skills</h2>
        <p className="mt-6 text-lead text-ink">I’ve used all of these in a project or a course.</p>
        <dl className="mt-6 space-y-5">
          {skills.map((g) => (
            <div key={g.group} className="items-baseline gap-x-6 sm:grid sm:grid-cols-[13rem_1fr]">
              <dt className="semi text-lg text-ink">{g.group}</dt>
              <dd className="text-lg max-sm:mt-1">{g.items.map((s, i) => <span key={s.name}>{i > 0 && ' '}<span className="whitespace-nowrap">{s.name}{i < g.items.length - 1 && ','}</span></span>)}</dd>
            </div>
          ))}
        </dl>
      </section>
    </section>
  )
}
