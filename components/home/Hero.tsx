'use client'

import { useState } from 'react'
import { asset, site } from '@/lib/site'
import { AbilityCard } from './AbilityCard'
import { Portrait } from './Portrait'
import { Sign } from './Sign'

export function Hero() {
  const [card, setCard] = useState(false)
  return (
    <section aria-labelledby="hero-name" className="hero">
      <div className="frame hero-in">
        <div className="hero-text">
          <h1 id="hero-name" className="kit text-display">Hi, I’m <span translate="no" className="signature">Gurkirat Singh Ater</span></h1>
          <div className="hero-am mt-5">
            <p className="kit text-title"><span aria-hidden="true">I’m a</span><span className="sr-only">I’m a Computer Science student, web developer, soccer player and hackathon winner.</span></p>
            <Sign />
          </div>
          <p className="mt-6 max-w-[33rem] text-lead text-ink">
            I go to the University of Guelph and I like building things with voice, cameras and 3D. In January I start a co-op with the Ontario Public Service.
          </p>
          <p className="mt-8 flex flex-wrap gap-3 max-sm:gap-2 max-sm:[&>a]:px-4.5">
            <a href="#work" className="btn btn-main">See my work</a>
            <a href={asset(site.resume)} download className="btn">Download Resume</a>
          </p>
        </div>
      </div>
      <button type="button" className="me" aria-haspopup="dialog" aria-label="My ability card" onClick={() => setCard(true)}>
        <Portrait />
        <span className="btn">My ability card</span>
      </button>
      <AbilityCard open={card} onClose={() => setCard(false)} />
    </section>
  )
}
