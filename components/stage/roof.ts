/** The roof, after the great covered grounds: fabric panels on cables, meeting at a hub that carries the scoreboard. */
import * as THREE from 'three'
import { NIGHT, perimeter, type Uniforms } from './ground'

const EDGE = 47
const TOP = 60
/** Height at `r`, which is 0 at the hub and 1 at the outer wall. */
const roofAt = (r: number) => TOP - (TOP - EDGE) * r ** 1.8

export function roof(shared: Uniforms) {
  const ring = perimeter(20)
  const total = ring[ring.length - 1]!.s
  // The long sides are cut into short lengths, so the ribs run straight.
  const outer = ring.flatMap((p, i) => {
    const q = ring[i + 1]
    const cuts = q ? Math.max(1, Math.round((q.s - p.s) / 5)) : 1
    return Array.from({ length: cuts }, (_, k) => {
      const t = k / cuts
      const at = (a: number, b: number | undefined) => a + ((b ?? a) - a) * t
      return { x: at(p.x + p.nx * 49, q && q.x + q.nx * 49), z: at(p.z + p.nz * 49, q && q.z + q.nz * 49), s: at(p.s, q?.s) / total }
    })
  })
  const RINGS = 14
  const position: number[] = []
  const uv: number[] = []
  const index: number[] = []
  // Equal steps of angle would crowd the corners, so panels follow the wall instead.
  outer.forEach((p, i) => {
    for (let j = 0; j <= RINGS; j++) {
      const r = 0.03 + (j / RINGS) * 0.97
      position.push(p.x * r, roofAt(r), p.z * r)
      uv.push(p.s, r)
      if (i && j < RINGS) {
        const [a, b] = [(i - 1) * (RINGS + 1) + j, i * (RINGS + 1) + j]
        // Faces down only: a camera above the roof sees straight through it.
        index.push(a, a + 1, b, a + 1, b + 1, b)
      }
    }
  })
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geometry.setIndex(index)
  const material = new THREE.ShaderMaterial({
    uniforms: { ...shared, uCheer: { value: 0 } },
    vertexShader: 'varying vec3 vPos; varying vec2 vUv; void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vPos = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `
      varying vec3 vPos; varying vec2 vUv; uniform float uTime, uCheer; ${NIGHT}
      float band(float x, float at, float w) { float e = fwidth(x) * 0.7 + 1e-5; return smoothstep(w + e, w - e, abs(x - at)); }
      void main() {
        float d = distance(cameraPosition, vPos), r = vUv.y;
        float n = 52.0, u = vUv.x * n, f = abs(fract(u) - 0.5) * 2.0;
        float e = fwidth(u) * 1.4;
        float rib = smoothstep(0.93 - e, 0.97, f) * (1.0 - smoothstep(0.5, 1.2, e));
        /* Each panel sags between its cables and glows where the evening comes through. */
        float sag = 1.0 - f * f;
        float tone = 0.72 + 0.28 * hash(vec2(floor(u), step(0.46, r)));
        vec3 cloth = mix(vec3(0.030, 0.050, 0.115), vec3(0.075, 0.115, 0.235), sag) * tone;
        vec3 inner = mix(vec3(0.075, 0.11, 0.24), vec3(0.15, 0.21, 0.40), sag) * (0.85 + 0.15 * tone);
        vec3 c = mix(inner, cloth, smoothstep(0.45, 0.47, r));
        c *= 0.75 + 0.4 * smoothstep(1.0, 0.5, r);
        /* A clear ring of glass between the two, and glazing along the outer wall. */
        float glass = band(r, 0.47, 0.022) * smoothstep(0.1, 0.25, f < 0.9 ? fract(u * 3.0) : 0.0);
        c = mix(c, vec3(0.16, 0.36, 0.78), glass);
        c = mix(c, vec3(0.008, 0.013, 0.03), max(rib * 0.8, max(band(r, 0.445, 0.005), max(band(r, 0.497, 0.005), max(band(r, 0.72, 0.004), band(r, 0.24, 0.003))))));
        c = mix(c, vec3(0.006, 0.01, 0.024), smoothstep(0.93, 0.95, r));
        c = mix(c, vec3(0.006, 0.01, 0.024), smoothstep(0.075, 0.06, r));
        /* Light thrown up from the bowl. */
        c *= 0.30 + 0.72 * uLight + 0.25 * uCheer * (0.5 + 0.5 * sin(uTime * 9.0 - r * 20.0));
        c = sun(c * mix(1.0, 0.45, uPool.z) * mix(vec3(1.0), vec3(0.80, 0.17, 1.05), uDay), 5.2);
        gl_FragColor = vec4(haze(c, d * 0.45), 1.0);
        #include <colorspace_fragment>
      }`,
  })

  // Cables from the hub out over the bowl, and the struts that hold the board.
  const cable = new THREE.CylinderGeometry(0.05, 0.05, 1, 5)
  const lines: THREE.Matrix4[] = []
  const span = (a: THREE.Vector3, b: THREE.Vector3, thick = 1) => {
    const mid = a.clone().add(b).multiplyScalar(0.5)
    const way = b.clone().sub(a)
    const long = way.length()
    lines.push(new THREE.Matrix4().compose(mid, new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.normalize()), new THREE.Vector3(thick, long, thick)))
  }
  for (let i = 0; i < 26; i++) {
    const p = outer[Math.round((i / 26) * (outer.length - 1))]!
    span(new THREE.Vector3(p.x * 0.03, TOP - 3.5, p.z * 0.03), new THREE.Vector3(p.x * 0.46, roofAt(0.46) - 0.6, p.z * 0.46), 1.4)
  }
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) span(new THREE.Vector3(x * 2.4, TOP - 1, z * 2.4), new THREE.Vector3(x * 4, BOARD.y + BOARD.high / 2, z * 4 + BOARD.z), 2)
  const wires = new THREE.InstancedMesh(cable, new THREE.ShaderMaterial({
    uniforms: shared,
    vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); if (cameraPosition.y > 48.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }',
    fragmentShader: 'uniform float uLight; void main() { gl_FragColor = vec4(vec3(0.20, 0.26, 0.42) * (0.25 + 0.75 * uLight), 1.0); }',
  }), lines.length)
  lines.forEach((m, i) => wires.setMatrixAt(i, m))
  wires.frustumCulled = false
  return { geometry, material, wires }
}

export const BOARD = { y: 27.5, z: -6, high: 5.8, wide: 10.4 }

/** Four screens round a frame, with the score and the clock. */
export function scoreboard(shared: Uniforms) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 560
  const c = canvas.getContext('2d')!
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  const family = getComputedStyle(document.body).fontFamily
  let last = ''
  const draw = (home: number, minute: number, goal: boolean) => {
    const key = `${home} ${minute} ${goal}`
    if (key === last) return
    last = key
    c.fillStyle = goal ? '#0d3fd0' : '#050d28'
    c.fillRect(0, 0, 1024, 560)
    c.textAlign = 'center'
    if ('fontStretch' in c) c.fontStretch = 'condensed'
    c.fillStyle = '#f5f8ff'
    if (goal) {
      c.font = `820 400px ${family}`
      c.fillText('GOAL', 512, 420, 960)
    } else {
      c.font = `720 96px ${family}`
      c.fillText('ATER', 200, 130)
      c.fillText('BUGS', 824, 130)
      c.fillStyle = '#8fb2ff'
      c.fillText(`${minute}′`, 512, 130)
      c.fillStyle = '#f5f8ff'
      c.font = `820 380px ${family}`
      c.fillText(String(home), 200, 470)
      c.fillText('0', 824, 470)
      c.fillStyle = '#4f8dff'
      c.fillRect(462, 320, 100, 26)
    }
    map.needsUpdate = true
  }
  draw(0, 1, false)
  const geometry = new THREE.CylinderGeometry(BOARD.wide * 0.76, BOARD.wide * 0.7, BOARD.high, 4, 1).rotateY(Math.PI / 4).toNonIndexed()
  geometry.computeVertexNormals()
  const material = new THREE.ShaderMaterial({
    uniforms: { ...shared, uMap: { value: map } },
    vertexShader: 'varying vec3 vNor, vPos; varying vec2 vUv; void main() { vUv = uv; vNor = normal; vec4 w = modelMatrix * vec4(position, 1.0); vPos = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vNor, vPos; varying vec2 vUv; uniform sampler2D uMap; ${NIGHT}
      void main() {
        vec3 c = vec3(0.006, 0.01, 0.022);
        if (abs(vNor.y) < 0.5) {
          vec2 q = vec2(fract(vUv.x * 4.0), vUv.y);
          vec2 in_ = (q - vec2(0.03, 0.06)) / vec2(0.94, 0.88);
          if (in_.x > 0.0 && in_.x < 1.0 && in_.y > 0.0 && in_.y < 1.0) c = texture2D(uMap, in_).rgb * (0.25 + 0.7 * uLight);
        }
        gl_FragColor = vec4(haze(c, distance(cameraPosition, vPos) * 0.4), 1.0);
        #include <colorspace_fragment>
      }`,
  })
  return { geometry, material, draw }
}
