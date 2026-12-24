'use client'

import { useEffect, useRef, useState } from 'react'
import type { Shot } from '@/lib/projects'
import { asset } from '@/lib/site'
import { backing, fit, Picture } from '../ui/Picture'

export function Gallery({ shots, name, compact = false }: { shots: Shot[]; name: string; compact?: boolean }) {
  const box = useRef<HTMLDialogElement>(null)
  const swipe = useRef<number | null>(null)
  const [at, setAt] = useState<number | null>(null)
  const open = at === null ? null : shots[at]!
  const go = (step: number) => setAt((i) => (i === null ? i : (i + step + shots.length) % shots.length))

  useEffect(() => {
    if (at !== null && !box.current?.open) box.current?.showModal()
  }, [at])

  const wide = shots.filter((s) => s.width >= s.height)
  const tall = shots.filter((s) => s.width < s.height)
  const [lead, ...others] = wide
  // Seen among other text, the pictures stay small and share rows.
  const across = wide.length % 3 === 0 ? 'lg:col-span-2' : wide.length === 1 ? 'lg:col-span-4' : 'lg:col-span-3'

  const thumb = (shot: Shot, className: string, sizes: string, eager = false) => (
    <figure key={shot.src} className={className}>
      <button
        type="button"
        aria-label={`Enlarge: ${shot.caption}`}
        onClick={() => setAt(shots.indexOf(shot))}
        className={`block w-full cursor-zoom-in overflow-hidden rounded-md border border-line ${backing(shot)} transition-colors hover:border-steel ${shot.width < shot.height ? 'aspect-[5/9]' : 'aspect-[16/10]'}`}
      >
        <Picture shot={shot} sizes={sizes} eager={eager} className={`h-full w-full ${fit(shot)}`} />
      </button>
      <figcaption className="mt-3 text-[0.9375rem]">{shot.caption}</figcaption>
    </figure>
  )

  return (
    <section aria-label={`${name} screenshots`}>
      <div className="grid gap-x-6 gap-y-10 lg:grid-cols-6">
        {compact && wide.map((s) => thumb(s, across, '(min-width: 1024px) 45vw, 92vw'))}
        {!compact && lead && thumb(lead, 'lg:col-span-6', '(min-width: 1408px) 1280px, 92vw', true)}
        {tall.length > 0 && (
          <div className={`grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:col-span-6 ${compact ? 'lg:grid-cols-5' : ''}`}>
            {tall.map((s) => thumb(s, '', '(min-width: 768px) 30vw, 45vw'))}
          </div>
        )}
        {!compact && others.map((s, i) => thumb(s, others.length % 2 && i === 0 && others.length > 1 ? 'lg:col-span-6' : 'lg:col-span-3', '(min-width: 1024px) 45vw, 92vw'))}
      </div>

      <dialog
        ref={box}
        aria-label={`${name} screenshots`}
        onClose={() => setAt(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(1)
          if (e.key === 'ArrowLeft') go(-1)
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) box.current?.close()
        }}
        className="m-0 h-dvh w-screen overscroll-contain bg-transparent open:enter"
      >
        {open && (
          <div className="flex h-full flex-col p-3 sm:p-6">
            <div className="flex shrink-0 items-center justify-between gap-4">
              <p className="tabular-nums" aria-live="polite">{at! + 1} of {shots.length}</p>
              <button type="button" className="btn min-h-11 px-4 py-1.5" onClick={() => box.current?.close()}>Close</button>
            </div>
            <div
              className="flex min-h-0 flex-1 items-center justify-center py-4"
              onPointerDown={(e) => (swipe.current = e.clientX)}
              onPointerUp={(e) => {
                const d = swipe.current === null ? 0 : e.clientX - swipe.current
                swipe.current = null
                if (Math.abs(d) > 50) go(d < 0 ? 1 : -1)
              }}
            >
              <img key={open.src} src={asset(open.src)} width={open.width} height={open.height} alt={open.alt} draggable={false} className="enter h-auto max-h-full w-auto max-w-full touch-pan-y rounded-sm object-contain" />
            </div>
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-6 gap-y-3">
              <p className="max-w-[60ch] text-white">{open.caption}</p>
              <p className="flex gap-3">
                <button type="button" className="btn min-h-11 px-4 py-1.5" onClick={() => go(-1)}>Previous</button>
                <button type="button" className="btn min-h-11 px-4 py-1.5" onClick={() => go(1)}>Next</button>
              </p>
            </div>
          </div>
        )}
      </dialog>
    </section>
  )
}
