/**
 * One attacking move, played on a loop: all seven projects touch the ball and the last one
 * scores. Every position is worked out from the time alone, so the move can be paused,
 * slowed or shown as a still at any moment. Metres and seconds.
 */
import { lineup } from '@/lib/stage'

type Key = readonly [t: number, x: number, z: number]
type Spot = { x: number; z: number }

export const TEAM = Object.keys(lineup)
export const LOOP = 27.5

/** Where each player runs. The last key matches the first. */
const runs: Record<string, Key[]> = {
  mediq: [[0, -44, 0], [6, -42, 1], [17, -35, 0], [22, -35, 0], [27.5, -44, 0]],
  'genomic-parser': [[0, -27, -14], [2.3, -26, -16], [3.6, -22, -16], [10, -17, -12], [17, -12, -11], [22, -12, -11], [27.5, -27, -14]],
  jarvis: [[0, -6, -1], [4.7, -9, -3], [5.9, -5, 1], [12, 4, 3], [17.3, 10, 4], [22, 11, 4], [27.5, -6, -1]],
  checkers: [[0, -27, 16], [7, -21, 15], [8.3, -15, 17], [17, -3, 18], [22, -3, 18], [27.5, -27, 16]],
  vital: [[0, 2, 21], [9.9, 15, 23], [11.4, 21, 24], [17.3, 31, 19], [22, 32, 20], [27.5, 2, 21]],
  holohand: [[0, 3, -24], [13, 17, -25], [14.6, 24, -23], [17.3, 30, -18], [22, 30, -18], [27.5, 3, -24]],
  vela: [[0, 24, 1], [9, 29, 3], [14.6, 32, 2], [15.8, 38, 0], [17.3, 43.5, -1], [20.3, 45.5, 11], [22.5, 44, 11], [27.5, 24, 1]],
}

/** Passes in order: who plays it, when, who takes it, when, and how high it goes. */
const passes = [
  { from: 'mediq', at: 1.2, to: 'genomic-parser', by: 2.3, high: 0 },
  { from: 'genomic-parser', at: 3.6, to: 'jarvis', by: 4.7, high: 0 },
  { from: 'jarvis', at: 5.9, to: 'checkers', by: 7, high: 0 },
  { from: 'checkers', at: 8.3, to: 'vital', by: 9.9, high: 6 },
  { from: 'vital', at: 11.4, to: 'holohand', by: 13, high: 8 },
  { from: 'holohand', at: 14.6, to: 'vela', by: 15.8, high: 0 },
] as const
const SHOT = 17.3
export const GOAL = 18
/** The ball is out of play from here until the keeper has it again. */
const DEAD = 23
export const NET = { x: 53.9, y: 1.7, z: 2.3 }
/** How large the players are drawn from above, or they would be specks. */
export const TALL = 3.4
/** How far the goals grow with them: away from the line, up, and across. The boards behind and the six-yard box set the limits. */
export const BIG = [1.8, TALL, 2.4] as const
type Scale = { x: number; y: number; z: number }

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const wrap = (t: number) => ((t % LOOP) + LOOP) % LOOP

/** Smooth curve through the keys, easing to a stop wherever a player waits. */
export function where(slug: string, time: number): Spot {
  const k = runs[slug]!
  const t = wrap(time)
  let i = k.findIndex((e) => e[0] > t) - 1
  if (i < 0) i = k.length - 2
  const [a, b] = [k[i]!, k[i + 1]!]
  const span = b[0] - a[0]
  const slope = (j: number, axis: 1 | 2) => {
    if (j === 0 || j === k.length - 1) return 0
    const [p, q, r] = [k[j - 1]!, k[j]!, k[j + 1]!]
    const [u, v] = [(q[axis] - p[axis]) / (q[0] - p[0]), (r[axis] - q[axis]) / (r[0] - q[0])]
    return u * v <= 0 ? 0 : (2 * u * v) / (u + v)
  }
  const s = (t - a[0]) / span
  const curve = (axis: 1 | 2) =>
    a[axis] * (2 * s ** 3 - 3 * s ** 2 + 1) + slope(i, axis) * span * (s ** 3 - 2 * s ** 2 + s) + b[axis] * (3 * s ** 2 - 2 * s ** 3) + slope(i + 1, axis) * span * (s ** 3 - s ** 2)
  return { x: curve(1), z: curve(2) }
}

/** Metres a second, along each axis. */
export function pace(slug: string, t: number): Spot {
  const [a, b] = [where(slug, t - 0.05), where(slug, t + 0.05)]
  return { x: (b.x - a.x) * 10, z: (b.z - a.z) * 10 }
}

/** Who has the ball, or who is about to. */
export function holder(time: number) {
  const t = wrap(time)
  if (t >= SHOT) return t > DEAD ? 'mediq' : null
  let who: string = 'mediq'
  for (const p of passes) if (t >= p.at) who = p.to
  return who
}

/**
 * The ball. `size` is how large the players are drawn, because it sits just ahead of their
 * feet. `goal` is how large the goals are. `trail` is where the current pass began.
 */
export function ballAt(time: number, size: number, goal: Scale = { x: 1, y: 1, z: 1 }): { x: number; y: number; z: number; live: boolean; trail: Spot | null } {
  const t = wrap(time)
  const feet = (slug: string, when: number) => {
    const p = where(slug, when)
    const v = pace(slug, when)
    const speed = Math.hypot(v.x, v.z)
    // Standing still, it waits on the side the attack goes.
    const [dx, dz] = speed > 0.4 ? [v.x / speed, v.z / speed] : [1, 0]
    const touch = (0.42 + 0.2 * Math.min(1, speed / 4) * (0.5 + 0.5 * Math.sin(when * 7))) * size
    return { x: p.x + dx * touch, z: p.z + dz * touch }
  }
  const pass = passes.find((p) => t >= p.at && t < p.by)
  if (pass) {
    const [a, b] = [feet(pass.from, pass.at), feet(pass.to, pass.by)]
    const k = (t - pass.at) / (pass.by - pass.at)
    // Quick off the boot, slowing on the grass.
    const e = pass.high ? k : 1 - (1 - k) ** 1.5
    return { x: a.x + (b.x - a.x) * e, y: Math.sin(k * Math.PI) * pass.high, z: a.z + (b.z - a.z) * e, live: true, trail: a }
  }
  if (t >= SHOT && t <= DEAD) {
    const a = feet('vela', SHOT)
    const net = { x: 52.5 + (NET.x - 52.5) * goal.x, y: NET.y * goal.y, z: NET.z * goal.z }
    if (t < GOAL) {
      const k = (t - SHOT) / (GOAL - SHOT)
      return { x: a.x + (net.x - a.x) * k, y: net.y * k + Math.sin(k * Math.PI) * 0.5, z: a.z + (net.z - a.z) * (k * 0.35 + k * k * 0.65), live: true, trail: a }
    }
    const f = t - GOAL
    return { x: net.x - Math.min(f, 0.8) * 0.4, y: Math.max(0, net.y - 4.9 * f * f), z: net.z, live: true, trail: null }
  }
  const h = holder(t) ?? 'mediq'
  return { ...feet(h, t), y: 0, live: !(t > DEAD && t < LOOP - 0.25), trail: null }
}

/** The other side. They hold a shape, slide with the ball and never quite get there. */
const shape: Spot[] = [{ x: 49.5, z: 0 }, { x: 35, z: -9 }, { x: 35, z: 11 }, { x: 22, z: 6 }, { x: 11, z: -10 }, { x: 9, z: 12 }, { x: -13, z: 5 }]
export const RIVALS = shape.length

export function rival(i: number, time: number, size: number): Spot {
  const t = wrap(time - 0.55)
  const b = ballAt(Math.min(t, GOAL), 1)
  if (t > GOAL) {
    // After a goal they drift back, to stand where the next move begins.
    const next = ballAt(0, 1)
    const k = clamp((t - GOAL) / (LOOP - GOAL))
    const back = k * k * (3 - 2 * k)
    b.x += (next.x - b.x) * back
    b.z += (next.z - b.z) * back
  }
  const base = shape[i]!
  if (i === 0) return { x: base.x + 1.2 * clamp((b.x - 22) / 16), z: clamp(b.z * 0.16, -2.6, 2.6) }
  // The goalmouth belongs to the keeper.
  const p = { x: Math.min(41.5, base.x + (b.x - 4) * 0.24 + Math.sin(time * 0.6 + i * 2.1) * 1.2), z: base.z + (b.z - base.z) * 0.3 + Math.cos(time * 0.5 + i * 1.3) * 1.1 }
  // Keep clear of the players in blue, so nobody runs through anybody.
  const room = 1.15 * size
  for (const slug of TEAM) {
    const q = where(slug, time)
    const [dx, dz] = [p.x - q.x, p.z - q.z]
    const d = Math.hypot(dx, dz) || 1
    if (d < room) {
      const push = (room - d) / d
      p.x += dx * push
      p.z += dz * push
    }
  }
  return p
}

/** 0 when nobody is kicking; otherwise how far through the swing the player is. */
export function swing(slug: string, time: number) {
  const t = wrap(time)
  const when = slug === 'vela' ? SHOT : passes.find((p) => p.from === slug)?.at
  if (when === undefined) return 0
  const k = (t - when + 0.3) / 0.75
  return k > 0 && k < 1 ? k : 0
}

/** When the keeper sets off: the right way, but too late. */
export const LEAP = SHOT + 0.2

/** How far over a diving body tips, in radians. */
export const TIP = 1.5
/**
 * A keeper's dive, `k` seconds after setting off: over in half a second, down on the grass, up again, and a walk
 * back to the middle. `lean` is how far the body has tipped, `lift` how far off its standing height it is, and
 * `out` how far across the goal, from 0 to 1. `reach` is the height of the body as it gets there.
 */
export function dive(k: number, reach = 0.9) {
  const ease = (a: number, b: number) => {
    const t = clamp((k - a) / (b - a))
    return t * t * (3 - 2 * t)
  }
  const lean = ease(0, 0.5) * (1 - ease(1.7, 2.7))
  // The body turns about the hips, 0.9 metres up. Lying down, it rests on its side.
  const rest = (a: number) => 0.9 * Math.cos(a) + 0.2 * Math.sin(a) - 0.9
  const jump = clamp((reach - 0.9 - rest(TIP)) / 0.92, 0.3, 1.4)
  return { lean, lift: rest(lean * TIP) + jump * Math.sin(clamp(k / 0.8) * Math.PI), out: ease(0, 0.65) * (1 - ease(2.8, 4.6)), down: k > 0 && k < 2.7, back: k > 2.8 && k < 4.6 }
}

/** The footer: a run-up, a shot from the spot, and a goal. Seconds from the start of the run. */
export const spotKick = { strike: 1.35, goal: 1.97, again: 8.2 }
