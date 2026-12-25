/**
 * Where the camera stands in the 3D stadium. The page asks for shots with
 * data-cue attributes; the scene reads them. The two never import each other.
 *
 * Metres. The centre spot is the origin, x runs goal to goal, z runs touchline
 * to touchline, y is up.
 */
type Vec = [number, number, number]

export type Shot3D = {
  /** Where the camera stands, and what it looks at. */
  from: Vec
  to: Vec
  fov: number
  /** Floodlight level. 0 stops rendering. */
  light: number
  /** Project whose place on the pitch is lit. */
  focus: string | null
  /** How strongly the seven players are marked on the grass. They are drawn larger the more they are. */
  marks: number
  /** What is happening on the pitch. */
  act: 'match' | 'player' | 'spot-kick' | 'ball' | 'run' | 'team' | 'none'
  /** Where on the screen the camera's target lands, from -1 to 1 each way. It keeps the subject clear of the words. */
  pan: [number, number]
}

const shot = (from: Vec, to: Vec, extra: Partial<Shot3D> = {}): Shot3D => ({ from, to, fov: 42, light: 1, focus: null, marks: 0, act: 'none', pan: [0, 0], ...extra })

type Cue = { wide: Shot3D; tall: Shot3D }

/** The line-up: seven-a-side, two at the back, three across the middle, attacking to the right. */
export const lineup: Record<string, { x: number; z: number }> = {
  mediq: { x: -44, z: 0 },
  'genomic-parser': { x: -27, z: -17 },
  checkers: { x: -27, z: 17 },
  holohand: { x: 2, z: -23 },
  jarvis: { x: -4, z: 0 },
  vital: { x: 2, z: 23 },
  vela: { x: 30, z: 0 },
}

/** One player from behind, close up, a little left of centre: between the words and the screenshot. */
const CLOSE = 0.205
const player = (slug: string, dir: Vec, shift = -0.12): Cue => {
  const { x, z } = lineup[slug]!
  const side: Vec = [dir[0] * CLOSE, 1.12, dir[2] * CLOSE]
  const from: Vec = [x + side[0], side[1], z + side[2]]
  const far = Math.hypot(side[0], side[2])
  // The camera's left, one metre long.
  const left: Vec = [-side[2] / far, 0, side[0] / far]
  return {
    wide: shot(from, [x + left[0] * shift, 1.0, z + left[2] * shift], { focus: slug, act: 'player' }),
    tall: shot(from, [x, 0.28, z], { focus: slug, act: 'player', fov: 56 }),
  }
}
const dark = (cue: Cue): Cue => ({ wide: { ...cue.wide, light: 0 }, tall: { ...cue.tall, light: 0 } })

/** Which side each player is filmed from, so that no two backgrounds match. */
const sides: Record<string, Vec> = {
  vela: [-15, 2.6, 12],
  mediq: [17, 2.8, 11],
  holohand: [-16, 3.2, 13],
  jarvis: [13, 2.6, 15],
  vital: [-14, 2.6, -14],
  'genomic-parser': [16, 2.6, 12],
  checkers: [15, 2.6, -13],
}
/** Three shots each: beside a screenshot, on the project's own page, and dark while the details are read. */
const players = Object.fromEntries(
  Object.entries(sides).flatMap(([slug, dir]) => [
    [slug, player(slug, dir)],
    [`${slug}-page`, player(slug, dir, 0.87)],
    [`${slug}-out`, dark(player(slug, dir))],
  ]),
)

/** The line up the wing: a ball rolls along it, then a player runs it. */
export const wing = { z: 25, ball: [-42, -39.4], run: [-34, 30] } as const
const rolling = (x: number): Cue => ({
  wide: shot([x, 0.24, wing.z + 0.72], [x, 0.11, wing.z], { fov: 40, light: 0.9, act: 'ball', pan: [-0.54, -0.42] }),
  tall: shot([x, 0.3, wing.z + 0.9], [x, 0.11, wing.z], { fov: 52, light: 0.9, act: 'ball', pan: [0, -0.05] }),
})
const running = (x: number): Cue => ({
  wide: shot([x, 1.25, wing.z + 5.4], [x, 0.95, wing.z], { fov: 42, light: 0.9, act: 'run', pan: [-0.56, -0.46] }),
  tall: shot([x, 1.3, wing.z + 5.6], [x, 0.95, wing.z], { fov: 52, light: 0.9, act: 'run', pan: [0, 0.02] }),
})
/** All seven together, as for a team photograph. */
const together: Cue = {
  wide: shot([0, 1.5, 7.4], [0, 0.98, 0], { fov: 42, light: 0.95, act: 'team', pan: [0.55, 0.16] }),
  tall: shot([0, 1.35, 6.6], [0, 0.98, 0], { fov: 68, light: 0.95, act: 'team', pan: [0, 0.12] }),
}

/** Where the trophies stand, and the spot the ball is struck from. */
export const podium = { x: 15, z: 11 }
export const spot = { x: 41.5, z: 0 }
const cups: Cue = {
  wide: shot([podium.x - 0.9, 1.7, podium.z + 7.4], [podium.x - 1.75, 1.75, podium.z], { fov: 40, focus: 'cups' }),
  tall: shot([podium.x, 1.8, podium.z + 8.6], [podium.x, 1.55, podium.z], { fov: 52, focus: 'cups' }),
}

const above: Cue = {
  wide: shot([0, 60, 72], [0, 0, -4], { marks: 1, light: 0.95, fov: 43, act: 'match' }),
  tall: shot([-104, 88, 0], [-8, 0, 0], { marks: 1, light: 0.95, fov: 56, act: 'match' }),
}

/** The players' tunnel, under the near stand. Metres, and seconds to walk it out to the landing shot. */
export const gate = { x: -20, z: 40.95, wide: 5, high: 3.2, long: 32, walk: 26, time: 2.6 } as const

export const cues: Record<string, Cue> = {
  hero: {
    wide: shot([gate.x, 1.9, 37], [4, 15, -24], { fov: 60, act: 'match' }),
    tall: shot([gate.x, 1.9, 37], [22, 9, -24], { fov: 72, act: 'match' }),
  },
  above,
  ...players,
  'ball-in': rolling(wing.ball[0]), 'ball-out': rolling(wing.ball[1]),
  'run-in': running(wing.run[0]), 'run-out': running(wing.run[1]),
  team: together,
  quiet: dark({ wide: shot([-6, 14, 30], [0, 6, 0]), tall: shot([-6, 14, 30], [0, 6, 0]) }),
  cups, 'cups-out': dark(cups),
  contact: {
    wide: shot([spot.x - 6.2, 0.95, 1.2], [spot.x + 11, 2.1, -3.4], { fov: 40, act: 'spot-kick' }),
    tall: shot([spot.x - 7.6, 1.25, 0.3], [spot.x + 11, -4.4, 0.2], { fov: 64, act: 'spot-kick' }),
  },
}

/** Live values shared between the page's controls and the scene's frame loop. */
export const stage = {
  /** Looking around by dragging, in radians. */
  turnX: 0,
  turnY: 0,
  dragging: false,
  /** Floodlights switched off by hand on the landing screen. */
  off: false,
  /** Project being pointed at in the line-up. */
  hover: null as string | null,
  /** Screen position of each place on the pitch, in CSS pixels. Written every frame. */
  at: {} as Partial<Record<string, { x: number; y: number; deep: boolean }>>,
  /** Share of the crowd being drawn. Lowered when frames are slow. */
  crowd: 1,
  /** Something opaque is over the whole page, so there is no point drawing. */
  covered: false,
  /** Set to 1 to strike the ball. The scene sets it back to 0 and later calls `shot`. */
  kick: 0,
  /** Where the visitor points at the goal, from -1 to 1 each way across the screen. Null aims at a corner. */
  aim: null as { x: number; y: number } | null,
  shot: (_goal: boolean) => {},
  /** Name a trick and the player on screen does it. */
  trick: null as 'juggle' | 'turn' | 'celebrate' | null,
  /** Projects that used the chosen skill. Their players jump. */
  used: [] as string[],
  /** The intro is still up. The walk out of the tunnel waits for it. */
  waiting: false,
  /** How much of the stadium is built, from 0 to 1. The intro counts with it. */
  built: 0,
  /** Called once, as the visitor comes out of the tunnel. */
  out: null as (() => void) | null,
  /** Set to 1 to send a wave round the crowd. The crowd also starts one itself now and then. */
  wave: 0,
  /** Read the page's camera markers again, after they change without the page changing height. */
  measure: () => {},
  /** Ask the scene to draw a frame, in case it is resting. */
  wake: () => {},
}
