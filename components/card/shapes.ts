/** Small pieces shared by the card, its jewels and the walkout. */
import * as THREE from 'three'

/** Mark something to be freed with the card. */
export type Keep = <T extends { dispose: () => void }>(x: T) => T

/** The shield's outline, shrunk by `inset`. */
export function shield(inset = 0) {
  const s = new THREE.Shape()
  const i = inset
  s.moveTo(0, 1.8 - i * 1.05)
  s.quadraticCurveTo(0.5, 1.58 - i, 0.86, 1.62 - i)
  s.lineTo(1.24 - i, 1.76 - i * 1.5)
  s.lineTo(1.24 - i, -1.18)
  s.quadraticCurveTo(1.22 - i, -1.52 + i * 0.6, 0.86 - i * 0.6, -1.64 + i)
  s.quadraticCurveTo(0.3, -1.78 + i, 0, -1.98 + i * 1.1)
  s.quadraticCurveTo(-0.3, -1.78 + i, -0.86 + i * 0.6, -1.64 + i)
  s.quadraticCurveTo(-1.22 + i, -1.52 + i * 0.6, -1.24 + i, -1.18)
  s.lineTo(-1.24 + i, 1.76 - i * 1.5)
  s.lineTo(-0.86, 1.62 - i)
  s.quadraticCurveTo(-0.5, 1.58 - i, 0, 1.8 - i * 1.05)
  return s
}

export const extrude = (shape: THREE.Shape, depth: number, bevel: number, z: number, segments = 3) =>
  new THREE.ExtrudeGeometry(shape, { depth, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: segments, curveSegments: 28 }).translate(0, 0, z)

export const family = () => getComputedStyle(document.body).fontFamily

export const goldInk = (c: CanvasRenderingContext2D, top: number, bottom: number) => {
  const g = c.createLinearGradient(0, top, 0, bottom)
  g.addColorStop(0, '#fff8dc')
  g.addColorStop(0.48, '#f3cf78')
  g.addColorStop(0.52, '#c98f2e')
  g.addColorStop(1, '#ffe9ae')
  return g
}
