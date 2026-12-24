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
  'genomic-parser': { x: -25, z: -17 },
  checkers: { x: -25, z: 17 },
  holohand: { x: 2, z: -23 },
  jarvis: { x: -4, z: 0 },
  vital: { x: 2, z: 23 },
  vela: { x: 30, z: 0 },
}

/** A low shot of one place on the pitch, with the player's spot right of centre. */
const player = (slug: string, side: Vec, wide: Vec, look = 7): Cue => {
  const { x, z } = lineup[slug]!
  const from: Vec = [x + side[0], side[1], z + side[2]]
  return {
    wide: shot(from, [x + wide[0], look, z + wide[2]], { focus: slug }),
    tall: shot([from[0], from[1] + 1.5, from[2]], [x + wide[0] * 0.2, look - 4, z + wide[2] * 0.2], { focus: slug, fov: 62 }),
  }
}
const dark = (cue: Cue): Cue => ({ wide: { ...cue.wide, light: 0 }, tall: { ...cue.tall, light: 0 } })

const vela = player('vela', [-15, 3.2, 12], [-4, 0, -4], 5)
const mediq = player('mediq', [17, 3.4, 11], [2, 0, 6], 5)
const holohand = player('holohand', [-16, 4, 13], [-4, 0, -5], 6)
const jarvis = player('jarvis', [13, 3, 17], [-8, 0, 2], 6)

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
  'vela-out': dark(vela), 'mediq-out': dark(mediq), 'holohand-out': dark(holohand), 'jarvis-out': dark(jarvis),
  quiet: dark({ wide: shot([-6, 14, 30], [0, 6, 0]), tall: shot([-6, 14, 30], [0, 6, 0]) }),
  contact: {
    wide: shot([-0.27, 0.15, 1.02], [-0.37, 0.25, -0.1], { fov: 38, light: 0.85 }),
    tall: shot([-0.35, 0.2, 1.0], [-0.02, -0.13, 0], { fov: 54 }),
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
  /** Ask the scene to draw a frame, in case it is resting. */
  wake: () => {},
}
