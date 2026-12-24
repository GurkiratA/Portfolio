'use client'

import { useState } from 'react'
import { asset, site } from '@/lib/site'
import { Outbound } from '../ui/Outbound'
import { Message } from './Message'
import { GoalPad, Shoot } from './Shoot'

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
    <section id="contact" data-cue="contact" data-cue-at="0.33" aria-labelledby="contact-title" className="relative flex min-h-svh flex-col justify-end lg:justify-center">
      <div aria-hidden="true" className="profile-shade" />
      <div aria-hidden="true" className="fog absolute inset-x-0 top-0 h-40 bg-linear-to-b from-midnight to-transparent" />
      <div aria-hidden="true" className="fog absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-midnight to-transparent" />
      <GoalPad />
      <div className="frame pointer-events-none relative grid pt-[46svh] pb-16 lg:grid-cols-12 lg:py-32">
        <div className="flex flex-col items-start *:pointer-events-auto lg:col-span-7">
          <h2 id="contact-title" className="kit text-display"><span className="hoard" data-kit="red">Bring me something that doesn’t work yet.</span></h2>
          <div className="panel mt-6 lg:max-w-[min(36rem,38vw)]">
          <p className="max-w-[34rem] lg:max-xl:max-w-[26rem] text-lead">
            I’m always up for a good hackathon team or a hard problem to work on. Write to me here or by email.
          </p>
          <Message />
          <p className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <a href={`mailto:${site.email}`} className="link semi text-[clamp(1.25rem,5.4vw,2rem)]" translate="no">{site.email}</a>
            <button type="button" onClick={copy} className="btn min-h-11 px-4 py-1.5 text-[0.9375rem]">
              <span aria-live="polite">{state === 'copied' ? 'Copied' : state === 'failed' ? 'Select it to copy' : 'Copy'}</span>
              {state === 'idle' && <span className="sr-only"> email address</span>}
            </button>
          </p>
          <p className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a href={asset(site.resume)} download className="btn btn-main">Download Resume</a>
            <Outbound href={site.linkedin}>LinkedIn</Outbound>
            <Outbound href={site.github}>GitHub</Outbound>
          </p>
          </div>
          <Shoot />
        </div>
      </div>
    </section>
  )
}
