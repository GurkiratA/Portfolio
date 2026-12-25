'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { goInto } from '@/lib/enter'
import { projects } from '@/lib/projects'
import { Picture } from '../ui/Picture'
import { Kit } from './Kit'

/**
 * The dressing room. Each project's shirt hangs in a locker. Under the mouse the shirt turns on its hook, and the
 * project is behind it. A press goes into the locker and comes out on the project's own page.
 */
export function Work() {
  const router = useRouter()
  const list = useRef<HTMLUListElement>(null)
  /** Open without the mouse on it: about to be entered, or named in the address. */
  const [open, setOpen] = useState<string>()

  const enter = async (link: HTMLElement, slug: string) => {
    flushSync(() => setOpen(slug))
    const box = link.querySelector('.locker-box')!
    // A finger, or a quick click, gets here before the shirt is out of the way.
    await Promise.race([Promise.allSettled(box.getAnimations({ subtree: true }).map((a) => a.finished)), new Promise((r) => setTimeout(r, 600))])
    goInto(box, () => router.push(`/work/${slug}/`))
  }

  // A link to one project, such as /#vela, opens its locker.
  useEffect(() => {
    const read = () => {
      const slug = window.location.hash.slice(1)
      if (!projects.some((x) => x.slug === slug)) return
      setOpen(slug)
      const link = list.current!.querySelector<HTMLElement>(`[data-slug="${slug}"]`)!
      link.scrollIntoView({ block: 'center', behavior: 'instant' })
      link.focus({ preventScroll: true })
    }
    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [])

  return (
    <section id="work" aria-labelledby="work-title" className="room">
      <div className="frame pt-14 pb-20 lg:pt-16 lg:pb-24">
        <h2 id="work-title" className="kit text-title">Things I’ve made</h2>
        <p className="mt-2 text-lead">Each shirt is a project. Pick one to see what’s behind it.</p>
        <ul ref={list} className="lockers">
          {projects.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/work/${p.slug}/`}
                data-slug={p.slug}
                data-open={open === p.slug || undefined}
                className="locker"
                onPointerEnter={(e) => { if (e.pointerType === 'mouse') setOpen(undefined) }}
                onClick={(e) => {
                  // A new tab opens the ordinary way.
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                  e.preventDefault()
                  void enter(e.currentTarget, p.slug)
                }}
              >
                <span className="locker-box">
                  <span className="locker-in" aria-hidden="true">
                    {p.behind
                      ? <Picture shot={p.behind} decorative sizes="(min-width: 1024px) 400px, 60vw" className="h-full w-full object-cover" />
                      : <span className="locker-text">{p.study.terminal?.text}</span>}
                  </span>
                  <span className="locker-kit"><Kit slug={p.slug} back={p.shirt.back} no={p.shirt.no} /></span>
                </span>
                <span className="locker-name" translate="no">{p.name}</span>
                <span className="locker-what">{p.shirt.what}</span>
                {p.award && <span className="locker-won">{p.award.split(' at ')[0]}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
