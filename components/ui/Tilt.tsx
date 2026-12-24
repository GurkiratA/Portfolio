'use client'

import { useRef, type ReactNode } from 'react'

/** Leans toward the pointer, with a light that follows it. Does nothing on touch or with reduced motion. */
export function Tilt({ children, className = '' }: { children: ReactNode; className?: string }) {
  const el = useRef<HTMLDivElement>(null)
  const set = (x: number, y: number) => {
    el.current?.style.setProperty('--rx', `${(0.5 - y) * 9}deg`)
    el.current?.style.setProperty('--ry', `${(x - 0.5) * 11}deg`)
    el.current?.style.setProperty('--gx', `${x * 100}%`)
    el.current?.style.setProperty('--gy', `${y * 100}%`)
  }
  return (
    <div
      className={`tilt ${className}`}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        set((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height)
      }}
      onPointerLeave={() => set(0.5, 0.5)}
    >
      <div ref={el} className="tilt-in">
        {children}
        <i aria-hidden="true" className="tilt-light" />
      </div>
    </div>
  )
}
