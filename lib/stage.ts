/**
 * What the 3D instrument should be doing. The page describes poses with
 * data-cue attributes; the scene reads them. The two never import each other.
 */
import type { PartId } from './projects'

export type Pose = {
  /** Where the focus sits on screen: -1 left / bottom, 1 right / top. */
  x: number
  y: number
  /** Diameter as a share of the viewport's shorter usable side. */
  size: number
  rx: number
  ry: number
  /** 0 assembled, 1 fully apart. */
  apart: number
  focus: PartId | null
  /** 0 shut, 1 open. */
  iris: number
  /** Overall brightness of the instrument. 0 stops rendering. */
  light: number
}

const pose = (p: Partial<Pose>): Pose => ({ x: 0, y: 0, size: 0.7, rx: 0.12, ry: -0.5, apart: 0, focus: null, iris: 0.35, light: 1, ...p })

type Cue = { wide: Pose; tall: Pose }

const part = (focus: PartId, iris: number, ry: number): Cue => ({
  wide: pose({ focus, x: 0.44, y: 0, size: 0.74, apart: 1, iris, ry, rx: 0.16 }),
  tall: pose({ focus, x: 0.12, y: 0.42, size: 0.72, apart: 1, iris, ry, rx: 0.16 }),
})
const dim = (cue: Cue): Cue => ({
  wide: { ...cue.wide, y: 0.35, light: 0 },
  tall: { ...cue.tall, y: 0.9, light: 0 },
})

const ring = part('ring', 0.4, -0.62)
const iris = part('iris', 0.02, -0.5)
const lens = part('lens', 0.8, -0.66)
const core = part('core', 1, -0.6)

export const cues: Record<string, Cue> = {
  hero: { wide: pose({ x: 0.78, y: -0.3, size: 0.78, ry: -0.52, rx: 0.14 }), tall: pose({ x: -0.42, y: 0.42, size: 0.66, ry: 0.42 }) },
  apart: { wide: pose({ apart: 1, size: 0.42, ry: -1.04, rx: 0.16, x: 0.02, y: -0.1, iris: 0.55 }), tall: pose({ apart: 1, size: 0.36, ry: -0.92, rx: 0.5, y: 0.08, iris: 0.55 }) },
  ring, iris, lens, core,
  'ring-out': dim(ring), 'iris-out': dim(iris), 'lens-out': dim(lens), 'core-out': dim(core),
  quiet: { wide: pose({ light: 0, x: 0.4 }), tall: pose({ light: 0, y: 0.6 }) },
  contact: { wide: pose({ x: 0.56, y: 0, size: 0.78, ry: -0.34, rx: 0.06, iris: 1 }), tall: pose({ x: 0.14, y: 0.4, size: 0.76, ry: -0.3, iris: 1 }) },
}

/** Live values shared between the page's controls and the scene's frame loop. */
export const stage = {
  /** Added rotation from dragging. */
  turnX: 0,
  turnY: 0,
  dragging: false,
  /** Taken apart by hand on the landing screen. */
  open: false,
  /** Idle movement stopped by the visitor. */
  paused: false,
  /** Part being pointed at in the exploded view. */
  hover: null as PartId | null,
  /** Screen position of each part, in CSS pixels. Written every frame. */
  at: {} as Partial<Record<PartId, { x: number; y: number; top: number; bottom: number }>>,
  /** Ask the scene to draw a frame, in case it is resting. */
  wake: () => {},
}
