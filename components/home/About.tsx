import { education } from '@/lib/profile'
import { asset, site } from '@/lib/site'

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative border-t border-line bg-midnight">
      <div className="frame grid gap-x-10 gap-y-10 py-24 lg:grid-cols-12 lg:py-36">
        <div className="lg:col-span-5">
          <h2 id="about-title" className="wide text-title">I like software you can talk to, point at and argue with.</h2>
          <img
            src={asset(site.portrait)}
            width={468}
            height={585}
            alt={`${site.name}, smiling, in a black turban, black shirt and black suit jacket.`}
            loading="lazy"
            decoding="async"
            className="mt-10 h-auto w-56 rounded-md sm:w-64 lg:mt-14 lg:w-80"
          />
        </div>
        <div className="space-y-6 text-lead lg:col-span-6 lg:col-start-7">
          <p className="text-white">
            I’m Gurkirat Singh Ater. Most of what I build starts with a question about people. How would a tired new mother measure something? What would a nurse do with gloves on? How do you show someone the inside of an engine?
          </p>
          <p>
            Then it becomes an engineering problem, which is the part I enjoy most. In the past year that has meant teaching a webcam to recognize objects, getting an assistant to know one voice from another, and designing a medical tool that can suggest a change but never make one alone.
          </p>
          <p>
            Vela and M.E.D.I.Q. both came out of hackathons, where I’ve learned a lot about building fast with other people. One won and the other came second. I care as much about what a system refuses to do as what it can do.
          </p>
          <p>
            Away from a keyboard I play cricket and tennis, and I’m part of the Punjabi and Sikh student communities at Guelph.
          </p>
          <dl className="grid gap-x-8 gap-y-6 border-t border-line pt-8 text-[1.0625rem] sm:grid-cols-2">
            <div>
              <dt className="font-semibold text-white">Studying</dt>
              <dd className="mt-1">{education.degree}. {education.detail}. {education.school}, {education.years}.</dd>
            </div>
            <div>
              <dt className="font-semibold text-white">Looking for</dt>
              <dd className="mt-1">Software and AI internships, hackathon teams, and people with a hard problem to work on.</dd>
              <dd className="mt-3"><a href={asset(site.resume)} download className="link">Download Resume</a></dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  )
}
