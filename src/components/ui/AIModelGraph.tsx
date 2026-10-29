'use client'

import { useMemo, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { modelGraph } from '@/content/portfolioData'

type Orientation = 'horizontal' | 'vertical'
type GraphNode = { id: string; label: string; layer: number; x: number; y: number; w: number }

const LAYERS = [
  { key: 'input', title: 'input', items: modelGraph.inputs, color: '#00f3ff' },
  { key: 'hidden', title: 'hidden', items: modelGraph.hidden, color: '#9d5cff' },
  { key: 'output', title: 'output', items: modelGraph.outputs, color: '#00ff66' },
]

const SIZE = {
  horizontal: { w: 600, h: 340, pillH: 34 },
  vertical: { w: 340, h: 470, pillH: 32 },
}

function layout(orientation: Orientation) {
  const { w, h } = SIZE[orientation]
  const nodes: GraphNode[] = []
  LAYERS.forEach((layer, li) => {
    const n = layer.items.length
    layer.items.forEach((label, i) => {
      if (orientation === 'horizontal') {
        const x = 90 + li * ((w - 180) / 2)
        const y = 40 + ((i + 0.5) * (h - 60)) / n
        nodes.push({ id: `${li}-${i}`, label, layer: li, x, y, w: 150 })
      } else {
        const x = ((i + 0.5) * w) / n
        const y = 60 + li * ((h - 110) / 2)
        nodes.push({ id: `${li}-${i}`, label, layer: li, x, y, w: w / n - 8 })
      }
    })
  })
  const edges: { from: GraphNode; to: GraphNode; d: string }[] = []
  for (const a of nodes) {
    for (const b of nodes) {
      if (b.layer !== a.layer + 1) continue
      const d =
        orientation === 'horizontal'
          ? `M${a.x + a.w / 2},${a.y} C${(a.x + b.x) / 2},${a.y} ${(a.x + b.x) / 2},${b.y} ${b.x - b.w / 2},${b.y}`
          : `M${a.x},${a.y + 16} C${a.x},${(a.y + b.y) / 2} ${b.x},${(a.y + b.y) / 2} ${b.x},${b.y - 16}`
      edges.push({ from: a, to: b, d })
    }
  }
  return { nodes, edges }
}

function Graph({ orientation, className }: { orientation: Orientation; className: string }) {
  const reduceMotion = useReducedMotion()
  const [hovered, setHovered] = useState<string | null>(null)
  const { nodes, edges } = useMemo(() => layout(orientation), [orientation])
  const { w, h, pillH } = SIZE[orientation]
  const fontSize = orientation === 'horizontal' ? 13 : 10.5

  const isLit = (e: (typeof edges)[number]) => hovered !== null && (e.from.id === hovered || e.to.id === hovered)

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} role="img" aria-labelledby={`graph-title-${orientation}`}>
      <title id={`graph-title-${orientation}`}>
        {`A small neural network: inputs ${modelGraph.inputs.join(', ')} feed hidden skills ${modelGraph.hidden.join(', ')}, which produce ${modelGraph.outputs.join(', ')}.`}
      </title>
      <defs>
        {/* userSpaceOnUse: straight edges have a zero-size bounding box, which would hide a bbox gradient. */}
        <linearGradient id={`edge-${orientation}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={orientation === 'horizontal' ? w : 0} y2={orientation === 'horizontal' ? 0 : h}>
          <stop offset="0%" stopColor="#00f3ff" />
          <stop offset="50%" stopColor="#9d5cff" />
          <stop offset="100%" stopColor="#00ff66" />
        </linearGradient>
        <filter id={`glow-${orientation}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Layer titles */}
      {LAYERS.map((layer, li) => {
        const first = nodes.find((n) => n.layer === li)!
        return orientation === 'horizontal' ? (
          <text key={layer.key} x={first.x} y={16} textAnchor="middle" fill={layer.color} opacity={0.75} fontSize={11} fontFamily="var(--font-mono)">
            {`[${layer.title}]`}
          </text>
        ) : (
          <text key={layer.key} x={4} y={first.y - pillH / 2 - 8} fill={layer.color} opacity={0.75} fontSize={10} fontFamily="var(--font-mono)">
            {`[${layer.title}]`}
          </text>
        )
      })}

      {edges.map((e, i) => (
        <g key={i}>
          <path
            d={e.d}
            fill="none"
            stroke={isLit(e) ? `url(#edge-${orientation})` : 'rgba(255,255,255,0.09)'}
            strokeWidth={isLit(e) ? 1.8 : 1}
            style={{ transition: 'stroke 0.25s, stroke-width 0.25s', opacity: hovered && !isLit(e) ? 0.35 : 1 }}
          />
          {!reduceMotion && i % 2 === 0 && (
            <circle r={2.2} fill={LAYERS[e.from.layer + 1].color} filter={`url(#glow-${orientation})`} opacity={0.9}>
              <animateMotion dur={`${2.4 + ((i * 37) % 17) / 10}s`} begin={`${((i * 53) % 30) / 10}s`} repeatCount="indefinite" path={e.d} />
            </circle>
          )}
        </g>
      ))}

      {nodes.map((n) => {
        const color = LAYERS[n.layer].color
        const active = hovered === n.id
        return (
          <g
            key={n.id}
            tabIndex={0}
            role="button"
            aria-label={n.label}
            onMouseEnter={() => setHovered(n.id)}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered(n.id)}
            onBlur={() => setHovered(null)}
            style={{ cursor: 'default', outline: 'none' }}
          >
            <rect
              x={n.x - n.w / 2}
              y={n.y - pillH / 2}
              width={n.w}
              height={pillH}
              rx={pillH / 2}
              fill={active ? `${color}26` : 'rgba(13,15,18,0.92)'}
              stroke={color}
              strokeOpacity={active ? 1 : 0.45}
              filter={active ? `url(#glow-${orientation})` : undefined}
              style={{ transition: 'fill 0.25s, stroke-opacity 0.25s' }}
            />
            <text x={n.x} y={n.y + fontSize * 0.36} textAnchor="middle" fill={active ? '#fff' : '#d4dbe3'} fontSize={fontSize} fontFamily="var(--font-inter)" fontWeight={500}>
              {n.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

/** A tiny feed-forward network of what goes in, what's learned, and what comes out. */
export default function AIModelGraph() {
  return (
    <>
      <Graph orientation="horizontal" className="hidden h-auto w-full sm:block" />
      <Graph orientation="vertical" className="block h-auto w-full sm:hidden" />
    </>
  )
}
