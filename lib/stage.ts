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
  /** How strongly the seven places are marked on the grass. */
  marks: number
}

const shot = (from: Vec, to: Vec, extra: Partial<Shot3D> = {}): Shot3D => ({ from, to, fov: 42, light: 1, focus: null, marks: 0, ...extra })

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

/** A low shot of one player. The shirt stands near the centre, between the words and the screenshot. */
const player = (slug: string, side: Vec, shift = -0.65): Cue => {
  const { x, z } = lineup[slug]!
  const from: Vec = [x + side[0], side[1], z + side[2]]
  const far = Math.hypot(side[0], side[2])
  // The camera's left, one metre long.
  const left: Vec = [-side[2] / far, 0, side[0] / far]
  return {
    wide: shot(from, [x + left[0] * shift, 3, z + left[2] * shift], { focus: slug }),
    tall: shot(from, [x, -2.6, z], { focus: slug, fov: 56 }),
  }
}
const dark = (cue: Cue): Cue => ({ wide: { ...cue.wide, light: 0 }, tall: { ...cue.tall, light: 0 } })

const vela = player('vela', [-15, 2.6, 12])
const mediq = player('mediq', [17, 2.8, 11])
const holohand = player('holohand', [-16, 3.2, 13])
const jarvis = player('jarvis', [13, 2.6, 15])

/** Where the trophies stand, and the spot the ball is struck from. */
export const podium = { x: 15, z: 11 }
export const spot = { x: 41.5, z: 0 }
const cups: Cue = {
  wide: shot([podium.x - 0.9, 1.7, podium.z + 7.4], [podium.x - 1.75, 1.75, podium.z], { fov: 40, focus: 'cups' }),
  tall: shot([podium.x, 1.8, podium.z + 8.6], [podium.x, 1.55, podium.z], { fov: 52, focus: 'cups' }),
}

const above: Cue = {
  wide: shot([0, 82, 52], [0, 0, 3], { marks: 1, light: 0.92, fov: 44 }),
  tall: shot([-104, 92, 0], [-14, 0, 0], { marks: 1, light: 0.92, fov: 52 }),
}

export const cues: Record<string, Cue> = {
  hero: {
    wide: shot([-20, 1.9, 31], [16, 8.6, -24], { fov: 50 }),
    tall: shot([-14, 1.9, 31], [6, 1, -24], { fov: 66 }),
  },
  above,
  vela, mediq, holohand, jarvis,
  // On a project's own page there is no screenshot beside the words, so the shirt moves over.
  'vela-page': player('vela', [-15, 2.6, 12], 4.6),
  'mediq-page': player('mediq', [17, 2.8, 11], 4.6),
  'holohand-page': player('holohand', [-16, 3.2, 13], 4.6),
  'jarvis-page': player('jarvis', [13, 2.6, 15], 4.6),
  'vela-out': dark(vela), 'mediq-out': dark(mediq), 'holohand-out': dark(holohand), 'jarvis-out': dark(jarvis),
  quiet: dark({ wide: shot([-6, 14, 30], [0, 6, 0]), tall: shot([-6, 14, 30], [0, 6, 0]) }),
  cups, 'cups-out': dark(cups),
  contact: {
    wide: shot([spot.x - 1.12, 0.24, -0.3], [spot.x + 11, 1.55, -1.1], { fov: 40, light: 0.95 }),
    tall: shot([spot.x - 2.4, 0.3, 0], [spot.x + 11, -2.75, 0], { fov: 66 }),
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
  /** Idle movement stopped by the visitor. */
  paused: false,
  /** Project being pointed at in the line-up. */
  hover: null as string | null,
  /** Screen position of each place on the pitch, in CSS pixels. Written every frame. */
  at: {} as Partial<Record<string, { x: number; y: number }>>,
  /** Something opaque is over the whole page, so there is no point drawing. */
  covered: false,
  /** Set to 1 to strike the ball. The scene counts it down to 0 and calls `scored`. */
  kick: 0,
  scored: () => {},
  /** Ask the scene to draw a frame, in case it is resting. */
  wake: () => {},
}
