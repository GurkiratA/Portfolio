/** Everyone on the team has their own shirt. `ink` is the name and number. */
type Look = { base: string; ink: string; trim: string; art?: React.ReactNode }

const bands = (from: number, to: number, step: number, wide: number) => Array.from({ length: Math.ceil((to - from) / step) }, (_, i) => ({ at: from + i * step, wide }))

const looks: Record<string, Look> = {
  // Sky stripes.
  vela: { base: '#f7fafc', ink: '#10254f', trim: '#10254f', art: bands(-6, 206, 32, 16).map(({ at, wide }) => <rect key={at} x={at} width={wide} height="220" fill="#7fc4ea" />) },
  // Number 1 is the keeper, so it doesn't match anyone.
  mediq: { base: '#ffd22e', ink: '#17181a', trim: '#17181a', art: <path d="M0 0H50V120H0ZM150 0H200V120H150Z" fill="#17181a" /> },
  // Navy, with hoops.
  holohand: { base: '#14245c', ink: '#ffffff', trim: '#ff7a2f', art: bands(96, 210, 38, 9).map(({ at, wide }) => <rect key={at} y={at} width="200" height={wide} fill="#ff7a2f" opacity="0.9" />) },
  // White, with a sash.
  jarvis: { base: '#fbfbf8', ink: '#17181a', trim: '#c81e32', art: <path d="M36 14L62 2L206 190L176 214Z" fill="#c81e32" /> },
  // Red, with white sleeves.
  vital: { base: '#cf2030', ink: '#ffffff', trim: '#ffffff', art: <path d="M0 0H52L48 110H0ZM200 0H148L152 110H200Z" fill="#fbfbf8" /> },
  // Halves.
  'genomic-parser': { base: '#5b2a86', ink: '#ffffff', trim: '#ffffff', art: <path d="M100 0H200V220H100Z" fill="#2b9fd1" /> },
  // Checks, of course.
  checkers: { base: '#fbfbf8', ink: '#10254f', trim: '#d8263a', art: bands(0, 220, 25, 25).flatMap(({ at }, r) => bands(0, 200, 25, 25).filter((_, c) => (r + c) % 2).map((c) => <rect key={`${at} ${c.at}`} x={c.at} y={at} width="25" height="25" fill="#d8263a" />)) },
}

const CUT = 'M76 21C86 31 114 31 124 21L152 32Q160 36 165 45L193 88L166 106L150 84Q153 146 154 205Q100 213 46 205Q47 146 50 84L34 106L7 88L35 45Q40 36 48 32Z'

/** The back of a football shirt on its hanger. */
export function Kit({ slug, back, no }: { slug: string; back: string; no: number }) {
  const k = looks[slug]!
  const id = `kit-${slug}`
  return (
    <svg viewBox="0 0 200 214" aria-hidden="true">
      <defs>
        <clipPath id={id}><path d={CUT} /></clipPath>
        <linearGradient id={`${id}-f`}>
          <stop offset="0.2" stopOpacity="0.2" /><stop offset="0.3" stopOpacity="0" /><stop offset="0.42" stopColor="#fff" stopOpacity="0.1" /><stop offset="0.58" stopOpacity="0" /><stop offset="0.7" stopOpacity="0.02" /><stop offset="0.8" stopOpacity="0.24" />
        </linearGradient>
      </defs>
      {/* The hanger, over the rail. */}
      <path d="M100 26V11Q100 6 105 5T108 -3A8 8 0 0 0 92 -3" fill="none" stroke="#d5d9d6" strokeWidth="3" strokeLinecap="round" />
      <path d="M72 30L100 17L128 30" fill="none" stroke="#c99a5f" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <g clipPath={`url(#${id})`}>
        <rect width="200" height="214" fill={k.base} />
        {k.art}
        <rect width="200" height="214" fill={`url(#${id}-f)`} />
        {/* The seams, a few folds, and the cuffs. */}
        <path d="M48 32Q54 58 50 84M152 32Q146 58 150 84" fill="none" stroke="#000" strokeOpacity="0.22" strokeWidth="1.6" />
        <path d="M62 204Q70 176 58 150M138 204Q131 172 143 146M52 92Q62 98 70 94M148 92Q138 98 130 94" fill="none" stroke="#000" strokeOpacity="0.13" strokeWidth="3" strokeLinecap="round" />
        <path d="M34 106L7 88M166 106L193 88" stroke={k.trim} strokeWidth="11" />
      </g>
      <path d="M76 21C86 31 114 31 124 21" fill="none" stroke={k.trim} strokeWidth="6" strokeLinecap="round" />
      <g textAnchor="middle" fill={k.ink} stroke={k.base} strokeWidth={slug === 'genomic-parser' ? 0 : 5} strokeLinejoin="round" paintOrder="stroke">
        <text x="100" y="64" fontSize="15.5" className="kit-name">{back}</text>
        <text x="100" y="146" fontSize="88" className="kit-no">{no}</text>
      </g>
    </svg>
  )
}

/** The same shirts for small sizes, without the name, number and folds. Drawn once, for MiniKit to use. */
export function MiniKits() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <clipPath id="mini-cut"><path d={CUT} /></clipPath>
      {Object.entries(looks).map(([slug, k]) => (
        <symbol key={slug} id={`mini-${slug}`} viewBox="2 16 196 196">
          <g clipPath="url(#mini-cut)"><rect width="200" height="214" fill={k.base} />{k.art}</g>
          <path d={CUT} fill="none" stroke="var(--rim)" strokeWidth="8" strokeLinejoin="round" />
        </symbol>
      ))}
    </svg>
  )
}

export const MiniKit = ({ slug, out }: { slug: string; out?: boolean }) => <svg className="mini" data-out={out || undefined} aria-hidden="true"><use href={`#mini-${slug}`} /></svg>
