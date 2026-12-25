'use client'

import { useState } from 'react'
import { asset, site } from '@/lib/site'
import { Outbound } from '../ui/Outbound'
import { Message } from './Message'

export function Contact() {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email)
      setState('copied')
    } catch {
      setState('failed')
    }
    setTimeout(() => setState('idle'), 2500)
  }

  return (
    <section id="contact" aria-labelledby="contact-title" className="dusk rounded-t-[2rem]">
      <div className="frame grid gap-x-16 gap-y-12 pt-20 pb-16 lg:grid-cols-12 lg:pt-28">
        <div className="lg:col-span-6">
          <h2 id="contact-title" className="kit text-display">Need a teammate?</h2>
          <p className="mt-5 max-w-[30rem] text-lead">
            I’m up for hackathons and side projects. Send me a message, or just say hi. I’ll get back to you.
          </p>
          <p className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3">
            <a href={`mailto:${site.email}`} className="link semi text-[clamp(1.125rem,4.6vw,1.5rem)]" translate="no">{site.email}</a>
            <button type="button" onClick={copy} className="btn min-h-11 px-4 py-1.5 text-[0.9375rem]">
              <span aria-live="polite">{state === 'copied' ? 'Copied' : state === 'failed' ? 'Select it to copy' : 'Copy'}</span>
              {state === 'idle' && <span className="sr-only"> email address</span>}
            </button>
          </p>
          <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a href={asset(site.resume)} download className="btn">Download Resume</a>
            <Outbound href={site.linkedin}>LinkedIn</Outbound>
            <Outbound href={site.github}>GitHub</Outbound>
          </p>
        </div>
        <div className="lg:col-span-6"><Message /></div>
      </div>
    </section>
  )
}
