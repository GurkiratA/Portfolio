'use client'

import { useState, type FormEvent } from 'react'
import { asset, site } from '@/lib/site'

type State = 'idle' | 'sending' | 'sent' | 'drafted' | 'wait' | 'check'

const says: Record<State, string> = {
  idle: '',
  sending: '',
  sent: 'Sent. Thanks, I’ll write back by email.',
  drafted: `It’s ready in your email app: press send there. If nothing opened, write to ${site.email}.`,
  wait: `That’s a lot of messages in one hour. Write to ${site.email} instead.`,
  check: 'Check the email address and try again.',
}

/** Sends straight to the inbox where the site can do that. Everywhere else it opens the visitor's email app with the message written. */
export function Message() {
  const [state, setState] = useState<State>('idle')

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (state === 'sending') return
    const form = e.currentTarget
    const words = Object.fromEntries(new FormData(form)) as Record<'name' | 'email' | 'message' | 'website', string>
    setState('sending')
    const status = process.env.NEXT_PUBLIC_API
      ? await fetch(asset('/api/message/'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(words) }).then((r) => r.status, () => 0)
      : 0
    if (status === 200) {
      setState('sent')
      form.reset()
    } else if (status === 429) setState('wait')
    else if (status === 400) setState('check')
    else {
      const draft = `${words.message}\n\n${words.name}\n${words.email}`
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`Portfolio message from ${words.name}`)}&body=${encodeURIComponent(draft)}`
      setState('drafted')
    }
  }

  return (
    <form onSubmit={send} className="message" aria-labelledby="message-title" onInput={() => state !== 'idle' && state !== 'sending' && setState('idle')}>
      <h3 id="message-title" className="semi text-head">Send a message</h3>
      <div className="grid gap-5 sm:grid-cols-2">
        <label>
          Your name
          <input name="name" required maxLength={100} autoComplete="name" />
        </label>
        <label>
          Your email
          <input name="email" type="email" required maxLength={200} autoComplete="email" spellCheck={false} />
        </label>
      </div>
      <label>
        Message
        <textarea name="message" required maxLength={5000} rows={5} />
      </label>
      <label className="message-trap" aria-hidden="true">
        Leave this empty
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <button type="submit" className="btn btn-main" aria-disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send Message'}</button>
        <p role="status" className="min-w-0 flex-1 basis-60 text-[0.9375rem] text-white">{says[state]}</p>
      </div>
    </form>
  )
}
