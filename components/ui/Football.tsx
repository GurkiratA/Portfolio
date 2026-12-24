import { useId, type SVGProps } from 'react'

/** A football, 100 units across and centred on 0, 0. */
export function Football(props: SVGProps<SVGSVGElement>) {
  const id = useId()
  // One panel in the middle, five round the edge, and the seams between them.
  const turn = [0, 72, 144, 216, 288]
  return (
    <svg viewBox="-50 -50 100 100" {...props}>
      <defs>
        <radialGradient id={`${id}l`} cx="36%" cy="28%" r="80%"><stop offset="0" stopColor="#fff" /><stop offset="0.55" stopColor="#d5def0" /><stop offset="1" stopColor="#6f82ab" /></radialGradient>
        <clipPath id={`${id}e`}><circle r="48" /></clipPath>
      </defs>
      <circle r="48" fill={`url(#${id}l)`} />
      <g clipPath={`url(#${id}e)`} fill="#0a1633" stroke="#0a1633" strokeWidth="2" strokeLinejoin="round">
        <path d="M0 -17L16.2 -5.3L10 13.8H-10L-16.2 -5.3Z" />
        {turn.map((a) => <g key={a} transform={`rotate(${a})`}><path d="M0 -17V-33M0 -33L14 -39L20 -52H-20L-14 -39Z" /><path d="M14 -39L27 -30" fill="none" /></g>)}
      </g>
    </svg>
  )
}
