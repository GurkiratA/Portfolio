'use client'

import { useEffect, useRef, useState } from 'react'

/** Heights of each pass, as a share of the pitch. Even steps are high and labelled above, so no line crosses a label. */
const PATHS: Record<number, number[]> = { 4: [62, 38, 64, 48], 5: [60, 40, 64, 36, 56] }

/** How a project works, drawn as a passing move toward goal. */
export function Move({ steps }: { steps: { name: string; detail: string }[] }) {
  const box = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(false)
  const ys = PATHS[steps.length] ?? steps.map((_, i) => (i % 2 ? 38 : 62))
  const xs = steps.map((_, i) => 5 + (i * 78) / (steps.length - 1))

  useEffect(() => {
    const io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && setSeen(true), { threshold: 0.45 })
    if (box.current) io.observe(box.current)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={box} className="move" data-seen={seen}>
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="move-lines">
        <g className="chalk">
          <path d="M0 0.4H99.6V99.6H0" />
          <path d="M99.6 18H80V82H99.6M99.6 34H92V66H99.6" />
          <path d="M80 41A6 13 0 0 0 80 59" />
        </g>
      </svg>
      <svg aria-hidden="true" className="move-lines">
        {steps.slice(1).map((s, i) => (
          <line key={s.name} className="pass" style={{ '--i': i } as React.CSSProperties} x1={`${xs[i]}%`} y1={`${ys[i]}%`} x2={`${xs[i + 1]}%`} y2={`${ys[i + 1]}%`} pathLength={1} />
        ))}
      </svg>
      <ol>
        {steps.map((s, i) => (
          <li key={s.name} style={{ '--px': `${xs[i]}%`, '--py': `${ys[i]}%`, '--i': i } as React.CSSProperties} data-end={i === steps.length - 1 || undefined} data-high={(i % 2 === 1 && i < steps.length - 1) || undefined}>
            <span aria-hidden="true" className="spot">{i + 1}</span>
            <span className="move-text">
              <span className="block font-semibold text-white">{s.name}</span>
              <span className="block text-[0.9375rem] leading-snug">{s.detail}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}
