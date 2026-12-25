/** Geometry and materials for the stadium. All of it is made here; there are no model files. */
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { gate, lineup } from '@/lib/stage'

export const SLUGS = Object.keys(lineup)

export const NIGHT = `
  uniform float uLight, uDay, uGate; uniform vec3 uPool;
  /* The way through the near stand, cut while the visitor walks out of it. */
  bool cut(vec3 p, float room) { return uGate > 0.5 && abs(p.x - float(${gate.x})) < ${(gate.wide / 2).toFixed(2)} + room && p.y < ${gate.high.toFixed(2)} + room && p.z > 40.0; }
  const vec3 SKY = vec3(0.0065, 0.013, 0.035);
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
  }
  /* Night air: distance fades to a haze that the floodlights brighten. */
  vec3 haze(vec3 c, float d) {
    vec3 air = SKY * 0.8 + vec3(0.0035, 0.009, 0.028) * uLight;
    c = mix(mix(air, vec3(0.16, 0.42, 1.0) * uLight, uDay), c, exp(-d * mix(0.0062, 0.0007, uDay)));
    /* Colours are deeper in the sun. */
    return max(mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, 1.0 + 0.28 * uDay), 0.0);
  }
  /* The surfaces are coloured for floodlights. The sun is stronger, and a little warm. */
  vec3 sun(vec3 c, float gain) { return c * mix(vec3(1.0), vec3(1.06, 1.0, 0.90) * gain, uDay); }`

const WORLD = `
  varying vec3 vPos; varying vec2 vUv;
  void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vPos = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`

export type Uniforms = { uLight: { value: number }; uDay: { value: number }; uTime: { value: number }; uPool: { value: THREE.Vector3 }; uGate: { value: number } }

/** Grass, mowing stripes and every line, worked out per pixel so they stay sharp at any distance. */
export function pitch(shared: Uniforms) {
  const geometry = new THREE.PlaneGeometry(150, 110).rotateX(-Math.PI / 2)
  const material = new THREE.ShaderMaterial({
    uniforms: {
      ...shared,
      uSpots: { value: SLUGS.map((s) => new THREE.Vector3(lineup[s]!.x, lineup[s]!.z, 0)) },
      /** Where the current pass began and where the ball is now, and how brightly to show it. */
      uPass: { value: new THREE.Vector4() },
      uTrail: { value: 0 },
      uRing: { value: 3 },
    },
    vertexShader: WORLD,
    fragmentShader: `
      varying vec3 vPos; varying vec2 vUv;
      uniform vec3 uSpots[${SLUGS.length}]; uniform vec4 uPass; uniform float uTrail, uRing;
      ${NIGHT}
      float aa;
      float stroke(float d) { float w = 0.06; return clamp((w - abs(d)) / aa + 0.5, 0.0, 1.0) * min(1.0, 2.0 * w / aa + 0.12); }
      float box(vec2 p, vec2 b) { vec2 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); }
      void main() {
        vec2 p = vPos.xz;
        float d = distance(cameraPosition, vPos);
        aa = max(length(fwidth(p)) * 0.8, 0.004);
        vec2 m = vec2(abs(p.x), p.y);
        float inside = step(box(p, vec2(52.5, 34.0)), 0.0);
        float line = stroke(box(p, vec2(52.5, 34.0)));
        line = max(line, inside * stroke(p.x));
        line = max(line, stroke(length(p) - 9.15));
        line = max(line, inside * stroke(box(m - vec2(52.5, 0.0), vec2(16.5, 20.16))));
        line = max(line, inside * stroke(box(m - vec2(52.5, 0.0), vec2(5.5, 9.16))));
        line = max(line, step(m.x, 36.0) * stroke(length(m - vec2(41.5, 0.0)) - 9.15));
        line = max(line, clamp((0.12 - length(m - vec2(41.5, 0.0))) / aa + 0.5, 0.0, 1.0));
        line = max(line, clamp((0.12 - length(p)) / aa + 0.5, 0.0, 1.0));
        line = max(line, inside * stroke(length(vec2(m.x, abs(m.y)) - vec2(52.5, 34.0)) - 1.0));

        /* Mown one way, then the other. */
        float s = sin(p.x * 3.14159 / 5.25);
        float stripe = smoothstep(-0.12, 0.12, s) * inside;
        float near = exp(-d * 0.5);
        float blades = noise(p * vec2(90.0, 34.0)) * 0.6 + noise(p * vec2(260.0, 120.0)) * 0.4;
        float turf = 0.86 + 0.18 * noise(p * 0.55) + (blades - 0.5) * (0.25 + 1.4 * near) * exp(-d * 0.05);
        vec3 grass = mix(vec3(0.007, 0.050, 0.026), vec3(0.012, 0.082, 0.038), stripe);
        if (inside < 0.5) grass = vec3(0.006, 0.036, 0.024);

        /* Lights sit all around the roof, so the grass is even with a sheen toward the far side. */
        vec3 v = normalize(cameraPosition - vPos);
        float sheen = pow(1.0 - max(v.y, 0.0), 5.0);
        float fall = 1.0 - 0.45 * smoothstep(20.0, 75.0, length(p * vec2(0.8, 1.0)));
        float pool = mix(1.0, 0.22 + 1.5 * exp(-dot(p - uPool.xy, p - uPool.xy) / 150.0), uPool.z);
        vec3 c = grass * turf * (0.12 + 1.55 * uLight * fall * pool);
        c += vec3(0.016, 0.042, 0.05) * sheen * uLight * turf * pool;
        /* By day the roof throws its own shadow over part of the grass. */
        c = sun(c * mix(vec3(1.0), vec3(1.7, 1.0, 0.62) * mix(0.72, 1.0, smoothstep(1.03, 0.97, length((p - vec2(9.0, 5.0)) / vec2(47.0, 31.0)))), uDay), 3.1);
        c = mix(c, vec3(0.62, 0.72, 0.86) * (0.10 + 0.75 * uLight * mix(0.45, 1.0, min(pool, 1.0))) * fall * (0.8 + 0.3 * blades), line * 0.85);

        for (int i = 0; i < ${SLUGS.length}; i++) {
          float r = distance(p, uSpots[i].xy), k = uSpots[i].z;
          float ring = clamp((0.016 + uRing * 0.022 - abs(r - uRing)) / aa + 0.5, 0.0, 1.0);
          c += k * (1.0 - uDay) * (vec3(0.06, 0.24, 0.95) * ring * 1.2 + vec3(0.02, 0.09, 0.34) * smoothstep(uRing, 0.0, r) * 0.55);
          c = mix(c, vec3(1.0, 0.64, 0.01), clamp(k * uDay * (ring + 0.22 * smoothstep(uRing, uRing * 0.4, r)), 0.0, 1.0));
        }
        if (uTrail > 0.0) {
          vec2 way = uPass.zw - uPass.xy; float k = clamp(dot(p - uPass.xy, way) / max(dot(way, way), 0.01), 0.0, 1.0);
          float off = length(p - uPass.xy - way * k);
          c += uTrail * k * (vec3(0.25, 0.55, 1.0) * clamp((0.16 - off) / aa + 0.5, 0.0, 1.0) + vec3(0.03, 0.14, 0.5) * smoothstep(1.3, 0.0, off));
        }
        gl_FragColor = vec4(haze(c, d), 1.0);
        #include <colorspace_fragment>
      }`,
  })
  return { geometry, material }
}

const A = 60
const B = 41
const R = 15
/** Points around the ground at the front row, each with the direction away from the pitch. */
export function perimeter(arc: number) {
  const out: { x: number; z: number; nx: number; nz: number; s: number }[] = []
  const corners = [[A - R, B - R, 0], [-(A - R), B - R, 1], [-(A - R), -(B - R), 2], [A - R, -(B - R), 3]] as const
  let s = 0
  const push = (x: number, z: number, nx: number, nz: number) => {
    const last = out[out.length - 1]
    if (last) s += Math.hypot(x - last.x, z - last.z) * 1.25
    out.push({ x, z, nx, nz, s })
  }
  for (const [cx, cz, q] of corners) {
    for (let i = 0; i <= arc; i++) {
      const a = (q + i / arc) * (Math.PI / 2)
      push(cx + Math.cos(a) * R, cz + Math.sin(a) * R, Math.cos(a), Math.sin(a))
    }
  }
  const first = out[0]!
  push(first.x, first.z, first.nx, first.nz)
  return out
}

/** Sweep a cross-section (distance out from the front row, height) around the ground. */
function sweep(profile: [number, number][], arc: number) {
  const ring = perimeter(arc)
  const position: number[] = []
  const uv: number[] = []
  const index: number[] = []
  const along = [0]
  for (let j = 1; j < profile.length; j++) along.push(along[j - 1]! + Math.hypot(profile[j]![0] - profile[j - 1]![0], profile[j]![1] - profile[j - 1]![1]))
  for (const p of ring) {
    profile.forEach(([o, h], j) => {
      position.push(p.x + p.nx * o, h, p.z + p.nz * o)
      uv.push(p.s, along[j]!)
    })
  }
  const n = profile.length
  for (let i = 0; i < ring.length - 1; i++) {
    for (let j = 0; j < n - 1; j++) {
      const a = i * n + j
      index.push(a, a + n, a + 1, a + 1, a + n, a + n + 1)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(index)
  return { geometry: g, length: ring[ring.length - 1]!.s }
}

/** The two tiers, each from its front row to its back: distance out, then height. */
export const TIERS: [[number, number], [number, number]][] = [[[0, 1.3], [23, 12.5]], [[21, 16.5], [47, 37]]]

/** The seats and steps. The people in them are in crowd.ts. */
export function stands(shared: Uniforms, arc: number) {
  const material = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: shared,
    vertexShader: WORLD,
    fragmentShader: `
      varying vec3 vPos; varying vec2 vUv;
      ${NIGHT}
      void main() {
        float d = distance(cameraPosition, vPos);
        if (cut(vPos, 0.0)) discard;
        vec2 q = vUv / vec2(0.62, 0.86);
        vec2 w = fwidth(q);
        float fine = 1.0 - smoothstep(0.25, 0.9, max(w.x, w.y));
        float rows = 1.0 - smoothstep(0.3, 1.0, w.y);
        vec2 cell = floor(q), f = fract(q);
        float seat = smoothstep(0.08, 0.2, f.x) * smoothstep(0.92, 0.8, f.x) * smoothstep(0.25, 0.42, f.y);
        float riser = mix(0.62, smoothstep(0.0, 0.55, f.y), rows);
        float block = abs(fract(vUv.x / 13.0) - 0.5) * 13.0;
        float aisle = 1.0 - smoothstep(0.5, 0.62 + fwidth(vUv.x), block);
        float tone = 0.75 + 0.5 * hash(cell) * fine + 0.18 * noise(vUv * 0.12);
        vec3 chair = mix(vec3(0.016, 0.038, 0.105), vec3(0.010, 0.040, 0.40), uDay) * tone * mix(0.7, 0.35 + 0.75 * seat, fine);
        vec3 c = mix(chair, vec3(0.05, 0.07, 0.11), aisle * 0.75) * (0.45 + 0.75 * riser);
        float bounce = exp(-max(vPos.y - 1.0, 0.0) * 0.055);
        c = sun(c * (0.10 + uLight * (0.26 + 1.05 * bounce) * mix(1.0, 0.5, uPool.z)), 2.6);
        gl_FragColor = vec4(haze(c, d), 1.0);
        #include <colorspace_fragment>
      }`,
  })
  return {
    material,
    lower: sweep(TIERS[0]!, arc).geometry,
    upper: sweep(TIERS[1]!, arc).geometry,
  }
}

/** Concrete, fascias and the outer wall, with a strip of windows under the roof. */
export function structure(shared: Uniforms, arc: number) {
  const material = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: shared,
    vertexShader: WORLD,
    fragmentShader: `
      varying vec3 vPos; varying vec2 vUv;
      ${NIGHT}
      void main() {
        float d = distance(cameraPosition, vPos);
        if (cut(vPos, 0.0)) discard;
        float rib = smoothstep(0.42, 0.5, abs(fract(vUv.x / 6.5) - 0.5));
        vec3 c = mix(vec3(0.007, 0.012, 0.028), vec3(0.022, 0.034, 0.068), rib);
        float pane = smoothstep(39.4, 39.6, vPos.y) * smoothstep(44.6, 44.4, vPos.y);
        c = mix(c, vec3(0.05, 0.13, 0.36) * (0.8 + 0.4 * hash(vec2(floor(vUv.x / 6.5), 3.0))), pane * (1.0 - rib));
        c = mix(c, vec3(c.r * 0.5, c.g * 0.9, c.b * 1.6) * mix(1.0, 0.16, pane * (1.0 - rib)), uDay);
        c = sun(c * (0.25 + 0.75 * uLight), 9.0);
        gl_FragColor = vec4(haze(c, d * 0.8), 1.0);
        #include <colorspace_fragment>
      }`,
  })
  return {
    material,
    parts: [
      sweep([[0, 0], [0, 1.3]], arc).geometry,
      sweep([[23, 12.5], [23, 13.2], [21, 13.2], [21, 13.4]], arc).geometry,
      sweep([[21, 16.2], [21, 16.5]], arc).geometry,
      sweep([[47, 37], [49, 38.5], [49, 47.2]], arc).geometry,
    ],
  }
}

function lettering(text: string, w: number, h: number, bg: string, ink: string, font: number) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const c = canvas.getContext('2d')!
  c.fillStyle = bg
  c.fillRect(0, 0, w, h)
  c.fillStyle = ink
  const family = getComputedStyle(document.body).fontFamily
  c.font = `760 ${font}px ${family}`
  c.textBaseline = 'middle'
  c.textAlign = 'center'
  c.letterSpacing = `${Math.round(font * 0.06)}px`
  c.fillText(text, w / 2, h / 2 + font * 0.04)
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = THREE.RepeatWrapping
  t.anisotropy = 8
  return t
}

/** LED boards by the touchline and the ribbon between the tiers. They carry the name, slowly. */
export function boards(shared: Uniforms, arc: number, name: string) {
  const led = (map: THREE.Texture, metres: number, high: number, power: number, flip: number) =>
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { ...shared, uMap: { value: map }, uSpan: { value: new THREE.Vector2(metres, high) }, uPower: { value: power }, uFlip: { value: flip } },
      vertexShader: WORLD,
      fragmentShader: `
        varying vec3 vPos; varying vec2 vUv;
        uniform sampler2D uMap; uniform vec2 uSpan; uniform float uPower, uTime, uFlip;
        ${NIGHT}
        void main() {
          float d = distance(cameraPosition, vPos);
          vec2 uv = vec2(vUv.x / uSpan.x * uFlip + uTime * 0.006, vUv.y / uSpan.y);
          vec3 c = texture2D(uMap, uv).rgb * uPower * (0.35 + 0.65 * uLight);
          /* By day they run through royal blue, teal and periwinkle, with the name in white. */
          float hue = fract(uv.x * 0.5 + uTime * 0.01) * 3.0;
          vec3 V = vec3(0.012, 0.035, 0.68), M = vec3(0.004, 0.27, 0.42), B = vec3(0.11, 0.17, 0.72);
          vec3 lit = hue < 1.0 ? mix(V, M, smoothstep(0.7, 1.0, hue)) : hue < 2.0 ? mix(M, B, smoothstep(1.7, 2.0, hue)) : mix(B, V, smoothstep(2.7, 3.0, hue));
          c = mix(c, mix(lit, vec3(0.95), smoothstep(0.12, 0.45, texture2D(uMap, uv).g)) * uLight, uDay);
          gl_FragColor = vec4(haze(c, d * 0.6), 1.0);
          #include <colorspace_fragment>
        }`,
    })
  const ribbon = sweep([[20.95, 13.5], [20.95, 16.1]], arc)
  const span = ribbon.length / Math.round(ribbon.length / 84)
  // Flat boards along the sides, open at the corners.
  const strip = (x0: number, z0: number, x1: number, z1: number) => {
    const len = Math.hypot(x1 - x0, z1 - z0)
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute([x0, 0.05, z0, x1, 0.05, z1, x1, 0.98, z1, x0, 0.98, z0], 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, len, 0, len, 0.93, 0, 0.93], 2))
    g.setIndex([0, 1, 2, 0, 2, 3])
    return g
  }
  return {
    ribbon: ribbon.geometry,
    ribbonMat: led(lettering(name, 4096, 128, '#050f28', '#86a8ea', 66), span, 2.6, 0.42, 1),
    sides: [strip(-50, -38.4, 50, -38.4), strip(-56.8, 32, -56.8, -32), strip(56.8, -32, 56.8, 32)].map((g) => g),
    sideMat: led(lettering(name, 2048, 64, '#0b38a6', '#cfdeff', 42), 30, 0.93, 0.5, 1),
  }
}

/** Floodlights along the inside edge of the roof, with their flare and beams. */
export function floodlights(shared: Uniforms & { uOn: { value: number } }) {
  const ring = perimeter(24)
  const total = ring[ring.length - 1]!.s
  const COUNT = 26
  const banks: { at: THREE.Vector3; face: THREE.Vector3; order: number }[] = []
  for (let i = 0; i < COUNT; i++) {
    const want = ((i + 0.5) / COUNT) * total
    const j = ring.findIndex((p) => p.s >= want)
    const a = ring[j - 1]!
    const b = ring[j]!
    const t = (want - a.s) / (b.s - a.s || 1)
    const nx = a.nx + (b.nx - a.nx) * t
    const nz = a.nz + (b.nz - a.nz) * t
    // On the ring beam, two thirds of the way out along the roof.
    const x = (a.x + (b.x - a.x) * t + nx * 49) * 0.7
    const z = (a.z + (b.z - a.z) * t + nz * 49) * 0.7
    banks.push({ at: new THREE.Vector3(x, 51.2, z), face: new THREE.Vector3(-nx, -0.75, -nz).normalize(), order: ((i * 7) % COUNT) / COUNT })
  }

  const quads = (each: (b: (typeof banks)[number]) => { pos: THREE.Vector3; corner: [number, number]; order: number }[][]) => {
    const position: number[] = []
    const uv: number[] = []
    const order: number[] = []
    const index: number[] = []
    for (const b of banks) {
      for (const q of each(b)) {
        const n = position.length / 3
        for (const v of q) {
          position.push(v.pos.x, v.pos.y, v.pos.z)
          uv.push(...v.corner)
          order.push(v.order)
        }
        index.push(n, n + 1, n + 2, n, n + 2, n + 3)
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
    g.setAttribute('order', new THREE.Float32BufferAttribute(order, 1))
    g.setIndex(index)
    return g
  }
  const corners: [number, number][] = [[-1, -1], [1, -1], [1, 1], [-1, 1]]

  // The lamps themselves: a panel of 8 by 2.
  const lamps = quads((b) => {
    const right = new THREE.Vector3(-b.face.z, 0, b.face.x).normalize()
    const up = new THREE.Vector3().crossVectors(right, b.face).normalize()
    return [corners.map((c) => ({ pos: b.at.clone().addScaledVector(right, c[0] * 3.1).addScaledVector(up, c[1] * 0.85), corner: c, order: b.order }))]
  })
  // The flare always faces the camera, so it only needs the centre.
  const flares = quads((b) => [corners.map((c) => ({ pos: b.at, corner: c, order: b.order }))])
  // A beam is a long flat triangle turned toward the camera along its own axis.
  const beams = quads((b) => [corners.map((c) => ({ pos: c[1] > 0 ? b.at : b.at.clone().addScaledVector(b.face, 74), corner: c, order: b.order }))])
  const axis = new Float32Array(banks.flatMap((b) => corners.flatMap(() => b.face.toArray())))
  beams.setAttribute('axis', new THREE.BufferAttribute(axis, 3))
  flares.setAttribute('axis', new THREE.BufferAttribute(axis, 3))

  const LIT = `uniform float uOn, uLight, uTime; attribute float order; varying float vLit; varying vec2 vUv;
    float lit() { return smoothstep(order * 0.75, order * 0.75 + 0.1, uOn) * uLight; }`
  const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending } as const

  return {
    lamps,
    flares,
    beams,
    lampMat: new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: shared,
      vertexShader: `${LIT} void main() { vUv = uv; vLit = lit(); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        /* From above the roof they would hang in front of the pitch. */
        if (cameraPosition.y > 48.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
      fragmentShader: `varying float vLit; varying vec2 vUv;
        void main() {
          vec2 g = (vUv * 0.5 + 0.5) * vec2(8.0, 2.0);
          vec2 f = fract(g) - 0.5; float w = max(fwidth(g.x), fwidth(g.y));
          float lamp = mix(1.0 - smoothstep(0.3, 0.44, length(f)), 0.6, smoothstep(0.35, 0.9, w));
          vec3 c = mix(vec3(0.02, 0.03, 0.055), vec3(0.93, 0.97, 1.0), lamp * vLit);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
    flareMat: new THREE.ShaderMaterial({
      ...add,
      depthTest: false,
      uniforms: { ...shared, uClear: { value: 1 } },
      vertexShader: `${LIT} attribute vec3 axis; varying float vFace;
        void main() {
          vUv = uv; vLit = lit();
          vec4 v = viewMatrix * vec4(position, 1.0);
          vFace = smoothstep(-0.1, 0.75, dot(normalize(cameraPosition - position), axis));
          v.xy += uv * (7.0 + 9.0 * vFace);
          gl_Position = projectionMatrix * v;
        }`,
      fragmentShader: `varying float vLit, vFace; varying vec2 vUv; uniform float uClear;
        void main() {
          float r = length(vUv);
          float core = exp(-r * r * 26.0), halo = pow(max(1.0 - r, 0.0), 3.0);
          float streak = exp(-abs(vUv.y) * 60.0) * pow(max(1.0 - abs(vUv.x), 0.0), 3.0);
          vec3 c = vec3(0.85, 0.93, 1.0) * core * 0.75 + vec3(0.16, 0.34, 0.85) * halo * 0.20 + vec3(0.35, 0.55, 1.0) * streak * 0.18;
          gl_FragColor = vec4(c * vLit * vFace * uClear, 1.0);
        }`,
    }),
    beamMat: new THREE.ShaderMaterial({
      ...add,
      side: THREE.DoubleSide,
      uniforms: shared,
      vertexShader: `${LIT} attribute vec3 axis;
        void main() {
          vUv = uv; vLit = lit();
          /* The far end of each beam wanders a few metres, like haze moving through it. */
          vec3 p = position;
          if (uv.y < 0.0) p += vec3(sin(uTime * 0.31 + order * 40.0), 0.0, cos(uTime * 0.27 + order * 57.0)) * 6.0;
          vec3 side = normalize(cross(axis, cameraPosition - p));
          float wide = uv.y > 0.0 ? 2.6 : 15.0;
          gl_Position = projectionMatrix * viewMatrix * vec4(p + side * uv.x * wide, 1.0);
        }`,
      fragmentShader: `varying float vLit; varying vec2 vUv;
        void main() {
          float along = vUv.y * 0.5 + 0.5;
          float edge = pow(max(1.0 - vUv.x * vUv.x, 0.0), 2.0);
          gl_FragColor = vec4(vec3(0.20, 0.36, 0.80) * edge * pow(along, 2.4) * 0.11 * vLit, 1.0);
        }`,
    }),
  }
}

/** Posts, bar and net, on the goal line at both ends. */
export function goals(shared: Uniforms) {
  // From above the players are drawn far larger than life, and the goals have to grow with them. Away from the line, up, and across.
  const uBig = { value: new THREE.Vector3(1, 1, 1) }
  const grow = 'uniform vec3 uBig; vec3 grow(vec3 p) { return vec3(sign(p.x) * (52.5 + (abs(p.x) - 52.5) * uBig.x), p.yz * uBig.yz); }'
  const post = new THREE.CylinderGeometry(0.06, 0.06, 1, 10)
  const frame: THREE.Matrix4[] = []
  const net: number[] = []
  const uv: number[] = []
  const index: number[] = []
  const quad = (pts: number[][], w: number, h: number) => {
    // Divided finely enough for a ball to push it out of shape.
    const n = net.length / 3
    const N = 14
    const [a, b, c, d] = pts as [number[], number[], number[], number[]]
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
      const [u, v] = [i / N, j / N]
      net.push(...([0, 1, 2].map((k) => (a[k]! * (1 - u) + b[k]! * u) * (1 - v) + (d[k]! * (1 - u) + c[k]! * u) * v) as [number, number, number]))
      uv.push(u * w, v * h)
      if (i < N && j < N) {
        const o = n + j * (N + 1) + i
        index.push(o, o + 1, o + N + 2, o, o + N + 2, o + N + 1)
      }
    }
  }
  for (const s of [-1, 1]) {
    const x = s * 52.5
    const back = s * 54.6
    const make = (px: number, py: number, pz: number, len: number, turn: boolean) =>
      frame.push(new THREE.Matrix4().compose(new THREE.Vector3(px, py, pz), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), turn ? Math.PI / 2 : 0), new THREE.Vector3(1, len, 1)))
    make(x, 1.22, -3.66, 2.44, false)
    make(x, 1.22, 3.66, 2.44, false)
    make(x, 2.44, 0, 7.44, true)
    quad([[back, 0, -3.66], [back, 0, 3.66], [back, 2.44, 3.66], [back, 2.44, -3.66]], 7.32, 2.44)
    quad([[x, 2.44, -3.66], [x, 2.44, 3.66], [back, 2.44, 3.66], [back, 2.44, -3.66]], 7.32, 2.1)
    for (const z of [-3.66, 3.66]) quad([[x, 0, z], [back, 0, z], [back, 2.44, z], [x, 2.44, z]], 2.1, 2.44)
  }
  const netGeo = new THREE.BufferGeometry()
  netGeo.setAttribute('position', new THREE.Float32BufferAttribute(net, 3))
  netGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  netGeo.setIndex(index)
  const posts = new THREE.InstancedMesh(
    post,
    new THREE.ShaderMaterial({
      uniforms: { ...shared, uBig },
      vertexShader: `${grow} void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(grow((instanceMatrix * vec4(position, 1.0)).xyz), 1.0); }`,
      fragmentShader: 'uniform float uLight; void main() { gl_FragColor = vec4(vec3(0.78, 0.86, 1.0) * (0.12 + 0.75 * uLight), 1.0); }',
    }),
    frame.length,
  )
  frame.forEach((m, i) => posts.setMatrixAt(i, m))
  return {
    posts,
    netGeo,
    netMat: new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { ...shared, uBig, uHit: { value: new THREE.Vector4(0, 0, 0, 0) } },
      vertexShader: `${grow}
        varying vec3 vPos; varying vec2 vUv; uniform vec4 uHit; uniform float uTime;
        void main() {
          vUv = uv; vec3 p = position;
          float held = smoothstep(52.5, 53.6, abs(p.x));
          vec3 off = p - uHit.xyz;
          p.x += sign(p.x) * held * (uHit.w * 0.95 * exp(-dot(off, off) * 0.55) + 0.02 * sin(uTime * 1.4 + p.z * 2.0 + p.y * 1.5));
          p = grow(p); vPos = p; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: `varying vec3 vPos; varying vec2 vUv; uniform float uLight;
        void main() {
          vec2 q = vUv / 0.14; vec2 w = fwidth(q);
          vec2 g = abs(fract(q) - 0.5);
          float cord = max(smoothstep(0.42 - w.x, 0.48, g.x), smoothstep(0.42 - w.y, 0.48, g.y));
          float a = mix(cord * 0.5, 0.14, smoothstep(0.4, 1.0, max(w.x, w.y)));
          gl_FragColor = vec4(vec3(0.7, 0.8, 1.0), a * (0.2 + 0.8 * uLight));
        }`,
    }),
  }
}

/** A match ball: twelve pentagons, stitched seams, lit from the roof. */
export function ball(shared: Uniforms) {
  const g = (1 + Math.sqrt(5)) / 2
  const points = [[0, 1, g], [0, -1, g], [0, 1, -g], [0, -1, -g], [1, g, 0], [-1, g, 0], [1, -g, 0], [-1, -g, 0], [g, 0, 1], [-g, 0, 1], [g, 0, -1], [-g, 0, -1]].map((p) => new THREE.Vector3(...(p as [number, number, number])).normalize())
  // The other twenty panels are centred on the faces of the same solid.
  const hexes: THREE.Vector3[] = []
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) {
    const [a, b, c] = [points[i]!, points[j]!, points[k]!]
    if (a.dot(b) > 0.4 && b.dot(c) > 0.4 && a.dot(c) > 0.4) hexes.push(a.clone().add(b).add(c).normalize())
  }
  return {
    geometry: new THREE.SphereGeometry(0.11, 96, 64),
    material: new THREE.ShaderMaterial({
      uniforms: { ...shared, uPent: { value: points }, uHex: { value: hexes } },
      vertexShader: 'varying vec3 vObj, vNor, vPos; void main() { vObj = normalize(position); vNor = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vPos = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `
        varying vec3 vObj, vNor, vPos; uniform vec3 uPent[12]; uniform vec3 uHex[20]; ${NIGHT}
        void main() {
          vec3 o = normalize(vObj);
          float best = -2.0, second = -2.0; float pent = 0.0; vec3 mine = o, other = o;
          for (int i = 0; i < 32; i++) {
            bool isPent = i < 12;
            vec3 c = isPent ? uPent[i] : uHex[i - 12];
            /* Pentagons are the smaller panels, so they reach a little less far. */
            float s = dot(o, c) / (isPent ? 0.9393 : 0.9148);
            if (s > best) { second = best; other = mine; best = s; mine = c; pent = isPent ? 1.0 : 0.0; }
            else if (s > second) { second = s; other = c; }
          }
          float gap = best - second;
          float seam = smoothstep(0.0, 0.022, gap);
          vec3 n = normalize(vNor + (mat3(1.0) * normalize(o - mine * dot(o, mine) + 1e-4)) * (1.0 - smoothstep(0.0, 0.07, gap)) * 0.55);
          vec3 v = normalize(cameraPosition - vPos);
          vec3 base = mix(vec3(0.72, 0.77, 0.86), vec3(0.012, 0.03, 0.10), pent);
          float grain = 0.94 + 0.06 * noise(o.xy * 220.0 + o.z * 90.0);
          float up = 0.5 + 0.5 * n.y;
          float key = max(dot(n, normalize(vec3(0.55, 0.75, -0.2))), 0.0);
          float side = max(dot(n, normalize(vec3(-0.75, 0.35, 0.35))), 0.0);
          vec3 c = base * grain * (0.03 + uLight * (0.10 + 0.16 * up + 0.72 * key + 0.20 * side));
          c += base * vec3(0.02, 0.10, 0.11) * (1.0 - up) * uLight;
          vec3 r = reflect(-v, n);
          float spec = 0.0;
          for (int i = 0; i < 6; i++) { float a = float(i) * 1.047 + 0.4; spec += pow(max(dot(r, normalize(vec3(cos(a), 0.62, sin(a)))), 0.0), 220.0); }
          float fres = pow(1.0 - max(dot(n, v), 0.0), 4.0);
          c += uLight * (vec3(0.85, 0.93, 1.0) * spec * 0.55 + vec3(0.10, 0.22, 0.6) * fres * 0.5);
          c = sun(c * mix(0.25, 1.0, seam), 1.3);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
    /** Soft contact shadow, thrown four ways by the four sides of the roof. */
    shadowGeo: new THREE.PlaneGeometry(1.3, 1.3).rotateX(-Math.PI / 2),
    shadowMat: new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: shared,
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 vUv; uniform float uLight, uDay;
        void main() {
          vec2 p = vUv * 0.65; float a = smoothstep(0.1, 0.0, length(p)) * 0.85;
          for (int i = 0; i < 4; i++) { float t = float(i) * 1.5708 + 0.6; vec2 d = vec2(cos(t), sin(t)); float s = clamp(dot(p, d) / 0.42, 0.0, 1.0); a += smoothstep(0.1, 0.02, length(p - d * s * 0.42)) * (1.0 - s) * (i == 0 ? mix(0.34, 1.1, uDay) : mix(0.34, 0.0, uDay)) * uLight; }
          gl_FragColor = vec4(0.0, 0.006, 0.02, min(a, 0.92));
        }`,
    }),
  }
}

/** The players' tunnel, open at the pitch end: a strip of turf, ribs, lamps overhead and the name along both walls. */
export function tunnel(shared: Uniforms, name: string) {
  const { x, z, wide, high, long } = gate
  const shell = new THREE.BoxGeometry(wide, high, long).translate(x, high / 2 + 0.02, z + long / 2)
  // Leave out the wall at the pitch end.
  const index = Array.from(shell.index!.array)
  shell.setIndex(shell.groups.filter((g) => g.materialIndex !== 5).flatMap((g) => index.slice(g.start, g.start + g.count)))
  const ribs: THREE.BufferGeometry[] = []
  for (let at = 0.16; at < long; at += 3) {
    for (const s of [-1, 1]) ribs.push(new THREE.BoxGeometry(0.2, high, 0.3).translate(x + s * (wide / 2 - 0.1), high / 2, z + at))
    ribs.push(new THREE.BoxGeometry(wide, 0.2, 0.3).translate(x, high - 0.1, z + at))
  }
  const vertexShader = `varying vec3 vPos, vNor; varying vec2 vUv;
    void main() { vUv = uv; vPos = position; vNor = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`
  return {
    geometry: mergeGeometries([shell, ...ribs])!,
    material: new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { ...shared, uMap: { value: lettering(name, 2048, 256, '#000', '#fff', 136) } },
      vertexShader,
      fragmentShader: `varying vec3 vPos, vNor; varying vec2 vUv; uniform sampler2D uMap; ${NIGHT}
        void main() {
          vec3 n = normalize(vNor), v = cameraPosition - vPos;
          if (dot(n, v) < 0.0) n = -n;
          float x = vPos.x - float(${x}), y = vPos.y, deep = vPos.z - ${z.toFixed(2)};
          float bay = fract((deep - 0.16) / 3.0) - 0.5;
          /* A lamp in the middle of every bay lights the walls and floor below it. */
          float lit = 0.30 + 0.95 * exp(-bay * bay * 11.0) * mix(0.55, 1.0, smoothstep(0.0, 3.0, y));
          float rib = step(0.5, abs(n.z)) + step(abs(bay), 0.5) * step(0.449, abs(bay)) * step(n.y, 0.5);
          vec3 c; float own = 0.0;
          if (n.y > 0.5) {
            /* Turf down the middle, rubber either side. */
            float turf = step(abs(x), 1.45), edge = smoothstep(0.045, 0.03, abs(abs(x) - 1.38));
            float blade = noise(vPos.xz * vec2(70.0, 26.0));
            c = mix(vec3(0.020, 0.024, 0.036), mix(vec3(0.010, 0.085, 0.034), vec3(0.015, 0.120, 0.046), step(0.5, fract(deep / 3.0))) * (0.7 + 0.6 * blade), turf);
            c = mix(c, vec3(0.62, 0.70, 0.82), edge);
            /* The lamps shine back off the rubber. */
            own = (1.0 - turf) * 0.16 * exp(-bay * bay * 60.0);
          } else if (n.y < -0.5) {
            c = vec3(0.018, 0.026, 0.05);
            own = smoothstep(0.075, 0.06, abs(bay)) * smoothstep(1.5, 1.46, abs(x)) * 1.5;
          } else {
            c = mix(mix(vec3(0.010, 0.028, 0.105), vec3(0.010, 0.040, 0.40), uDay), mix(vec3(0.030, 0.042, 0.075), vec3(0.022, 0.10, 0.34), uDay), smoothstep(2.42, 2.46, y));
            c = mix(c, vec3(0.009, 0.013, 0.028), smoothstep(0.92, 0.90, y));
            float ink = texture2D(uMap, vec2(vPos.z * sign(x) / 8.8, (y - 1.14) / 1.1)).r * step(1.14, y) * step(y, 2.24) * step(abs(n.z), 0.5);
            c = mix(c, vec3(0.62, 0.72, 0.92), ink);
            /* Two lines of light run the whole way out. */
            float strip = max(smoothstep(0.022, 0.012, abs(y - 1.0)), smoothstep(0.022, 0.012, abs(y - 2.36)));
            c += vec3(0.05, 0.22, 0.95) * strip * 1.3 / lit;
          }
          c = mix(c, mix(vec3(0.030, 0.044, 0.085), vec3(0.010, 0.040, 0.20), uDay), min(rib, 1.0) * step(n.y, 0.5));
          c = c * lit * mix(1.15, 2.6, uDay) + own * vec3(0.80, 0.90, 1.0);
          /* The ground outside spills in at the mouth. */
          float spill = exp(-deep * 0.34) * uLight;
          c += (c * 2.0 + mix(vec3(0.05, 0.08, 0.14), vec3(0.005, 0.025, 0.11), uDay)) * spill * mix(vec3(0.8, 0.95, 1.25), vec3(3.0, 2.9, 2.6), uDay);
          c *= mix(0.55, 1.0, smoothstep(0.0, 0.5, min(abs(abs(x) - ${(wide / 2).toFixed(2)}) + step(0.5, abs(n.x)), y + step(0.5, n.y))));
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
    /** The brightness of the ground, seen from the dark. It thins out as the visitor gets there. */
    mouth: new THREE.PlaneGeometry(wide, high).translate(x, high / 2, z),
    glow: new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: shared, vertexShader,
      fragmentShader: `varying vec3 vPos; varying vec2 vUv; uniform float uLight, uDay;
        void main() {
          float far = smoothstep(1.0, 17.0, cameraPosition.z - vPos.z);
          vec2 p = (vUv - vec2(0.5, 0.45)) * vec2(1.5, 1.3);
          gl_FragColor = vec4(mix(vec3(0.36, 0.52, 0.86), vec3(0.75, 0.74, 0.66), uDay) * exp(-dot(p, p) * 2.6) * far * uLight * 0.85, 1.0);
        }`,
    }),
  }
}
