/** Geometry for the instrument. Everything is built from numbers; there are no model files. */
import * as THREE from 'three'
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'

type P = [r: number, z: number]

/** Cut every corner of a closed profile so each edge catches a line of light. */
function chamfer(points: P[], cut: number): P[] {
  const out: P[] = []
  points.forEach((p, i) => {
    const a = points[(i + points.length - 1) % points.length]!
    const b = points[(i + 1) % points.length]!
    for (const q of [a, b]) {
      const d = Math.hypot(q[0] - p[0], q[1] - p[1])
      const k = Math.min(cut / d, 0.45)
      out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k])
    }
  })
  return out
}

/** Lathe marks run around the axis, which is what pulls highlights into a fan. */
function brushed(g: THREE.BufferGeometry) {
  const p = g.attributes.position!
  const t = new Float32Array(p.count * 4)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i)
    const y = p.getY(i)
    const d = Math.hypot(x, y) || 1
    t.set([-y / d, x / d, 0, 1], i * 4)
  }
  g.setAttribute('tangent', new THREE.BufferAttribute(t, 4))
  return g
}

/** Spin a closed profile around the optical axis (z). */
export function turned(points: P[], segments: number, cut = 0.018) {
  let loop = chamfer(points, cut)
  const area = loop.reduce((s, p, i) => {
    const q = loop[(i + 1) % loop.length]!
    return s + p[0] * q[1] - q[0] * p[1]
  }, 0)
  if (area < 0) loop = loop.reverse()
  loop.push(loop[0]!)
  const g = new THREE.LatheGeometry(loop.map(([r, z]) => new THREE.Vector2(r, z)), segments)
  g.rotateX(Math.PI / 2)
  g.deleteAttribute('uv')
  return brushed(toCreasedNormals(g, 0.5))
}

/** A plain rectangular ring. */
export const band = (inner: number, outer: number, back: number, front: number, segments: number, cut?: number) =>
  turned([[outer, back], [outer, front], [inner, front], [inner, back]], segments, cut)

/** Grip ridges around a barrel, merged into one mesh. */
export function knurl(radius: number, z: number, length: number, count: number) {
  const width = ((2 * Math.PI * radius) / count) * 0.56
  const pieces: THREE.BufferGeometry[] = []
  for (let i = 0; i < count; i++) {
    const g = new THREE.BoxGeometry(0.045, width, length)
    g.translate(radius, 0, z)
    g.rotateZ((i / count) * Math.PI * 2)
    pieces.push(g)
  }
  return mergeGeometries(pieces)
}

/** Small screws set into a face. */
export function screws(radius: number, z: number, count: number, size = 0.035) {
  const pieces: THREE.BufferGeometry[] = []
  for (let i = 0; i < count; i++) {
    const g = new THREE.CylinderGeometry(size, size, 0.03, 18)
    g.rotateX(Math.PI / 2)
    const a = ((i + 0.5) / count) * Math.PI * 2
    g.translate(Math.cos(a) * radius, Math.sin(a) * radius, z)
    pieces.push(g)
  }
  return mergeGeometries(pieces)
}

/** A lens element: two shallow spherical faces meeting at a thin edge. */
export function lensElement(radius: number, bulge: number, segments: number) {
  const pts: THREE.Vector2[] = []
  const n = 20
  for (let i = 0; i <= n; i++) {
    const t = i / n
    pts.push(new THREE.Vector2(Math.max(radius * t, 1e-4), -bulge * (1 - t * t)))
  }
  for (let i = n; i >= 0; i--) {
    const t = i / n
    pts.push(new THREE.Vector2(Math.max(radius * t, 1e-4), 0.03 + bulge * (1 - t * t)))
  }
  const g = new THREE.LatheGeometry(pts, segments)
  g.rotateX(Math.PI / 2)
  return g
}

export const PIVOT = 1.1

/** One aperture blade: part of a ring, drawn around the pivot it swings on. */
export function blade() {
  const inner = 0.84
  const outer = 1.16
  const from = -0.12
  const to = 2.15
  const s = new THREE.Shape()
  s.absarc(0, 0, outer, from, to, false)
  s.absarc(0, 0, inner, to, from, true)
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.004, bevelSegments: 1, curveSegments: 40 })
  g.translate(-PIVOT, 0, 0)
  return g
}

function plate(size: number, draw: (c: CanvasRenderingContext2D, k: number) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const c = canvas.getContext('2d')!
  c.translate(size / 2, size / 2)
  c.fillStyle = c.strokeStyle = '#fff'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  draw(c, size / 2)
  const t = new THREE.CanvasTexture(canvas)
  t.anisotropy = 8
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

const font = (px: number) => `600 ${px}px ${getComputedStyle(document.body).fontFamily}`

/** The millimetre scale engraved on the measuring ring. */
export const scalePlate = (size: number) =>
  plate(size, (c, k) => {
    for (let i = 0; i < 200; i++) {
      const long = i % 10 === 0
      const mid = i % 5 === 0
      c.save()
      c.rotate((i / 200) * Math.PI * 2)
      c.globalAlpha = long ? 1 : mid ? 0.8 : 0.5
      c.fillRect(-k * 0.0016, -k * 0.985, k * (long ? 0.0042 : 0.003), k * (long ? 0.072 : mid ? 0.05 : 0.034))
      if (long) {
        c.font = font(k * 0.036)
        c.fillText(String(i), 0, -k * 0.882)
      }
      c.restore()
    }
  })

/** The name around the lens, where a maker's name goes. */
export const namePlate = (size: number, text: string) =>
  plate(size, (c, k) => {
    c.font = font(k * 0.058)
    const step = 0.0585
    ;[0, Math.PI].forEach((turn) => {
      ;[...text].forEach((ch, i) => {
        c.save()
        c.rotate(turn + (i - (text.length - 1) / 2) * step)
        c.fillText(ch, 0, -k * 0.925)
        c.restore()
      })
    })
  })

/** A flat ring whose texture runs edge to edge across `outer`. */
export function face(inner: number, outer: number, segments: number) {
  return new THREE.RingGeometry(inner, outer, segments, 1)
}

/** A dark studio: one big softbox, two strips and a low fill. Rendered once into a reflection map. */
export function studio(gl: THREE.WebGLRenderer) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#010206')
  const add = (w: number, h: number, color: string, power: number, pos: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }))
    m.position.set(...pos)
    m.lookAt(0, 0, 0)
    scene.add(m)
  }
  add(7, 4.5, '#eef3ff', 9, [-5, 6.5, 5]) // key softbox, high on the left
  add(1, 11, '#dbe7ff', 12, [8.5, 0.5, 2.5]) // strip, right edge
  add(5, 2.2, '#c3d4f7', 3.6, [-8.5, -0.6, 4.4]) // card that front faces look into
  add(1.6, 9, '#8fb2ff', 4.2, [-8.5, -1, -3]) // card for the exploded view
  add(9, 1.4, '#2d55b5', 6, [0, -7, 4]) // cool floor
  const pmrem = new THREE.PMREMGenerator(gl)
  const target = pmrem.fromScene(scene, 0.025)
  pmrem.dispose()
  scene.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose()
      o.material.dispose()
    }
  })
  return target
}
