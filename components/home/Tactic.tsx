import type { ReactNode } from 'react'

/** A coach's board with a pitch chalked on it. */
export function Tactic({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <article className="tactic">
      <div aria-hidden="true" className="tactic-pitch">
        <i className="t-half" /><i className="t-ring" /><i className="t-spot" />
        {['a', 'b'].map((end) => <span key={end} className={`t-end t-${end}`}><i className="t-box" /><i className="t-six" /><i className="t-pen" /><i className="t-arc" /></span>)}
      </div>
      <div className={`tactic-in ${className}`}>{children}</div>
    </article>
  )
}

type Mark = [x: number, y: number]
/** A run is a curve, drawn from its first point to its last. The head is turned to follow it. */
type Run = [from: Mark, bend: Mark, to: Mark]

/** Noughts, crosses and runs. It takes the space that is left over, and stays away if there is too little. */
export function Play({ us, them, runs, tall = 150 }: { us: Mark[]; them: Mark[]; runs: Run[]; tall?: number }) {
  return (
    <div aria-hidden="true" className="play">
      <svg viewBox={`0 0 420 ${tall}`}>
        {us.map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r="11" />)}
        {them.map(([x, y]) => <path key={`${x} ${y}`} d={`M${x - 8} ${y - 8}l16 16m0-16l-16 16`} />)}
        {runs.map(([a, b, c], i) => (
          <g key={i} style={{ '--i': i } as React.CSSProperties}>
            <path className="run" pathLength="1" d={`M${a}Q${b} ${c}`} />
            <path className="run-head" d="M-10-8L0 0-10 8" transform={`translate(${c}) rotate(${((Math.atan2(c[1] - b[1], c[0] - b[0]) * 180) / Math.PI).toFixed(1)})`} />
          </g>
        ))}
      </svg>
    </div>
  )
}
