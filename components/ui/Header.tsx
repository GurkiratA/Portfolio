'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { asset, nav, site } from '@/lib/site'
import { flip, middle, tint, useMatch } from '@/lib/match'
import { LocalTime } from './LocalTime'
import { Outbound } from './Outbound'

export function Header() {
  const path = usePathname()
  const menu = useRef<HTMLDialogElement>(null)
  const day = useMatch()
  const [solid, setSolid] = useState(false)
  const [here, setHere] = useState('')
  const clock = useRef<HTMLSpanElement>(null)
  const played = useRef<HTMLSpanElement>(null)

  // A visitor who left it on a day match comes back to one.
  useEffect(() => void tint(), [path])

  useEffect(() => {
    const ids = nav.map((n) => n.href.slice(2))
    const read = () => {
      setSolid(window.scrollY > 40)
      // How far down the page you are, told as a match clock.
      const through = Math.min(1, window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight))
      if (clock.current) clock.current.textContent = `${Math.round(through * 90)}′`
      if (played.current) played.current.style.transform = `scaleX(${through})`
      const line = window.innerHeight * 0.4
      let found = ''
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) found = id
      }
      setHere(found)
    }
    read()
    window.addEventListener('scroll', read, { passive: true })
    return () => window.removeEventListener('scroll', read)
  }, [path])

  const current = (href: string) => (path === '/' && href === `/#${here}`) || (path.startsWith('/work') && href === '/#work')

  return (
    <header className={`fixed inset-x-0 top-0 z-30 border-b transition-colors duration-300 ${solid ? 'border-line/70 bg-midnight/95 backdrop-blur-md' : 'border-transparent'}`}>
      <div className="frame flex h-16 items-center justify-between gap-6">
        <p className="flex items-center gap-4">
          <Link href="/" className="semi inline-flex min-h-11 items-center whitespace-nowrap text-white" translate="no">{site.name}</Link>
          <span ref={clock} aria-hidden="true" className="clock">0′</span>
        </p>
        <nav aria-label="Main" className="ml-auto hidden items-center gap-5 text-[0.9375rem] lg:flex xl:gap-7">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={current(n.href) ? 'true' : undefined}
              className="pops border-b border-transparent py-1 transition-colors hover:text-white aria-[current]:border-electric aria-[current]:text-white"
            >
              <span>{n.label}</span>
            </Link>
          ))}
        </nav>
        <div className="max-lg:hidden"><LocalTime /></div>
        <button type="button" className="btn min-h-11 px-4 py-1.5 lg:hidden" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
          Menu
        </button>
      </div>
      <span ref={played} aria-hidden="true" className="absolute inset-x-0 -bottom-px h-0.5 origin-left scale-x-0 bg-electric" />

      <dialog ref={menu} aria-label="Menu" className="m-0 h-dvh w-screen overflow-y-auto overscroll-contain bg-midnight open:enter">
        <div className="frame flex min-h-full flex-col pb-10">
          <div className="flex h-16 shrink-0 items-center justify-between">
            <span className="semi text-white" translate="no">{site.name}</span>
            <button type="button" className="btn min-h-11 px-4 py-1.5" onClick={() => menu.current?.close()}>
              Close
            </button>
          </div>
          <nav aria-label="Main" className="mt-8 flex flex-col">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} onClick={() => menu.current?.close()} className="kit border-b border-line/60 py-4 text-3xl text-white active:text-electric">
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-4 pt-10">
            <a href={asset(site.resume)} download className="btn btn-main">Download Resume</a>
            <Outbound href={site.github}>GitHub</Outbound>
            <Outbound href={site.linkedin}>LinkedIn</Outbound>
            <button type="button" className="link min-h-11" onClick={(e) => flip(middle(e.currentTarget))}>{day ? 'Play at night' : 'Play by day'}</button>
          </div>
          <LocalTime className="mt-6" />
        </div>
      </dialog>
    </header>
  )
}
