/** Things that stand on the pitch or hang in the air: shirts, trophies, flags, dust and confetti. */
import * as THREE from 'three'
import { CLOTH, flagTexture } from './flag'
import { NIGHT, SLUGS, type Uniforms } from './ground'

const seeds = (n: number, k: number) => new Float32Array(n * 4).map((_, i) => ((Math.sin(i * k + 2.1) * 43758.5453) % 1 + 1) % 1)
const font = () => getComputedStyle(document.body).fontFamily

/** A shirt with nobody in it: a boxy tube for the body, two short ones for the sleeves. */
function shirtGeometry() {
  const position: number[] = []
  const kind: number[] = []
  const index: number[] = []
  const tube = (rows: number, cols: number, k: number, flip: boolean, at: (v: number, a: number) => [number, number, number]) => {
    const start = position.length / 3
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
      position.push(...at(j / rows, (i / cols) * Math.PI * 2))
      kind.push(k, j / rows)
    }
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const a = start + j * (cols + 1) + i
      const [b, c, d] = [a + 1, a + cols + 1, a + cols + 2]
      // Wound so the outside of the cloth faces out.
      index.push(...(flip ? [a, c, b, b, c, d] : [a, b, c, b, d, c]))
    }
  }
  const box = (c: number, p: number) => Math.sign(c) * Math.pow(Math.abs(c), p)
  // Height, half width and half depth, from the hem up to the collar.
  const cut = new THREE.CatmullRomCurve3([[-0.8, 0.5, 0.25], [-0.4, 0.475, 0.235], [0.05, 0.49, 0.25], [0.4, 0.54, 0.255], [0.6, 0.52, 0.21], [0.7, 0.38, 0.165], [0.755, 0.2, 0.13]].map(([y, w, d]) => new THREE.Vector3(w, y, d)))
  tube(34, 48, 0, true, (v, a) => {
    const p = cut.getPoint(v)
    const neck = Math.max(0, v - 0.93) / 0.07
    return [box(Math.cos(a), 0.72) * p.x, p.y - neck * 0.09 * Math.max(0, Math.sin(a)), box(Math.sin(a), 0.72) * p.z]
  })
  for (const s of [1, -1]) {
    tube(12, 24, 1, s < 0, (v, a) => {
      const x = 0.4 + v * 0.44
      const y = 0.5 - v * 0.42 - v * v * 0.05
      const r = 0.2 - v * 0.012
      // The opening is square to the arm, which points down and out.
      const up = Math.cos(a) * r
      return [s * (x + up * 0.62), y + up * 0.78, Math.sin(a) * (0.17 - v * 0.02)]
    })
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  g.setAttribute('kind', new THREE.Float32BufferAttribute(kind, 2))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

function shirtPrint(no: number, name: string) {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const x = c.getContext('2d')!
  x.fillStyle = '#fff'
  x.textAlign = 'center'
  if ('fontStretch' in x) x.fontStretch = 'condensed'
  x.font = `720 58px ${font()}`
  x.fillText(name.toUpperCase(), 256, 104, 300)
  x.font = `800 330px ${font()}`
  x.fillText(String(no), 256, 372, 360)
  const t = new THREE.CanvasTexture(c)
  t.anisotropy = 8
  return t
}

/** One shirt for each project, carrying its number. */
export function shirts(shared: Uniforms, players: { slug: string; name: string; no: number }[]) {
  const geometry = shirtGeometry()
  return SLUGS.map((slug) => {
    const p = players.find((x) => x.slug === slug)!
    const material = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { ...shared, uMap: { value: shirtPrint(p.no, p.name) }, uGlow: { value: 0 } },
      vertexShader: `
        attribute vec2 kind; uniform float uTime; varying vec3 vObj, vNor, vPos; varying vec2 vKind;
        void main() {
          vec3 p = position; vObj = p; vKind = kind;
          /* A breeze lifts the hem and the cuffs. */
          float loose = kind.x < 0.5 ? smoothstep(0.35, -0.8, p.y) : kind.y * 0.6;
          float gust = sin(uTime * 2.3 + p.x * 4.0 + p.y * 5.0) * 0.5 + sin(uTime * 3.7 - p.x * 7.0 + p.y * 9.0) * 0.25;
          p.z += gust * 0.055 * loose; p.x += sin(uTime * 1.9 + p.y * 4.0) * 0.022 * loose;
          vNor = normalize(mat3(modelMatrix) * (normal + vec3(cos(uTime * 2.3 + position.x * 4.0 + position.y * 5.0) * 0.35, 0.0, 0.0) * loose));
          vec4 w = modelMatrix * vec4(p, 1.0); vPos = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
        }`,
      fragmentShader: `
        varying vec3 vObj, vNor, vPos; varying vec2 vKind; uniform sampler2D uMap; uniform float uGlow; ${NIGHT}
        void main() {
          vec3 n = normalize(vNor), v = normalize(cameraPosition - vPos);
          bool inside = !gl_FrontFacing; if (dot(n, v) < 0.0) n = -n;
          bool sleeve = vKind.x > 0.5;
          /* Creases, stronger toward the waist and under the arms. */
          float fold = noise(vec2(vObj.x * 7.0 + vObj.y * 3.0, vObj.y * 4.0 - vObj.x * 2.0)) - 0.5;
          n = normalize(n + vec3(fold * 0.55, fold * 0.25, 0.0));
          float knit = 0.93 + 0.07 * sin(vObj.y * 420.0) * sin(vObj.x * 420.0);
          vec3 c = mix(vec3(0.016, 0.050, 0.215), vec3(0.010, 0.030, 0.135), smoothstep(0.45, 0.55, fract((vObj.x + vObj.y * 0.35) * 3.2)));
          float trim = sleeve ? smoothstep(0.86, 0.88, vKind.y) : max(smoothstep(0.955, 0.965, vKind.y), smoothstep(0.035, 0.025, vKind.y));
          c = mix(c, vec3(0.08, 0.30, 1.0), trim);
          if (!sleeve) {
            c = mix(c, vec3(0.08, 0.30, 1.0), smoothstep(0.90, 0.92, abs(vObj.x) / 0.5) * step(vObj.y, 0.3) * 0.8);
            vec2 uv = vec2((vObj.z > 0.0 ? vObj.x : -vObj.x) / 0.98 + 0.5, (vObj.y + 0.62) / 1.16);
            float ink = texture2D(uMap, uv).a * step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
            c = mix(c, vec3(0.86, 0.91, 1.0), ink);
          }
          float key = max(dot(n, normalize(vec3(0.35, 0.8, 0.45))), 0.0), fill = max(dot(n, normalize(vec3(-0.6, 0.5, -0.5))), 0.0);
          float face = max(dot(n, v), 0.0);
          vec3 lit = c * knit * (0.05 + uLight * (0.34 + 0.75 * key + 0.4 * fill + 0.62 * face));
          lit += pow(1.0 - face, 3.0) * vec3(0.12, 0.30, 0.95) * (0.25 + 0.6 * uGlow) * uLight;
          if (inside) lit = vec3(0.002, 0.005, 0.016);
          gl_FragColor = vec4(haze(lit, distance(cameraPosition, vPos) * 0.6), 1.0);
          #include <colorspace_fragment>
        }`,
    })
    const mesh = new THREE.Mesh(geometry, material)
    mesh.visible = false
    mesh.frustumCulled = false
    return mesh
  })
}

const METAL = `
  /* What polished metal would see here: dark sky, a ring of lamps, green below. */
  vec3 around(vec3 r) {
    float a = atan(r.z, r.x);
    float lamps = pow(0.5 + 0.5 * cos(a * 13.0), 10.0) * smoothstep(0.12, 0.0, abs(r.y - 0.42));
    float roof = smoothstep(0.30, 0.0, abs(r.y - 0.75)) * 0.35;
    vec3 c = mix(vec3(0.010, 0.045, 0.06), vec3(0.02, 0.05, 0.15), smoothstep(-0.25, 0.15, r.y));
    return c + vec3(1.0, 1.0, 1.05) * (lamps * 3.4 + roof) + vec3(0.10, 0.2, 0.5) * smoothstep(0.1, 0.0, abs(r.y - 0.06));
  }`

/** First and second place: two cups on plinths. */
export function cups(shared: Uniforms) {
  const group = new THREE.Group()
  const bowl = (wide: number) => new THREE.LatheGeometry(
    new THREE.CatmullRomCurve3([[0.0, 0.0], [0.3, 0.0], [0.31, 0.05], [0.2, 0.1], [0.075, 0.2], [0.06, 0.34], [0.1, 0.42], [0.06, 0.5], [0.2, 0.6], [0.38, 0.8], [0.44, 1.05], [0.47, 1.36], [0.5, 1.4], [0.47, 1.4], [0.42, 1.05], [0.2, 0.68], [0.0, 0.62]].map(([x, y]) => new THREE.Vector3(x! * wide, y!, 0)), false, 'catmullrom', 0.35).getPoints(120).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)),
    64,
  )
  const metal = (tint: [number, number, number]) => new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { ...shared, uTint: { value: new THREE.Vector3(...tint) } },
    vertexShader: 'varying vec3 vObj, vNor, vPos; void main() { vObj = position; vNor = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vPos = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vObj, vNor, vPos; uniform vec3 uTint; ${NIGHT} ${METAL}
      void main() {
        vec3 n = normalize(vNor), v = normalize(cameraPosition - vPos); if (dot(n, v) < 0.0) n = -n;
        float a = atan(vObj.z, vObj.x);
        /* Fluting around the lower bowl. */
        float flute = smoothstep(0.62, 0.68, vObj.y) * smoothstep(1.0, 0.9, vObj.y);
        n = normalize(n + vec3(-sin(a), 0.0, cos(a)) * sin(a * 20.0) * 0.35 * flute);
        vec3 r = reflect(-v, n);
        float f = pow(1.0 - max(dot(n, v), 0.0), 4.0);
        vec3 c = mix(uTint, vec3(1.0), f * 0.6) * (around(r) + 0.05) * (0.12 + 0.95 * uLight);
        c += uTint * max(dot(n, normalize(vec3(-0.3, 0.7, 0.6))), 0.0) * 0.22 * uLight;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  })
  const plinth = (label: string) => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const x = c.getContext('2d')!
    x.fillStyle = '#fff'
    x.textAlign = 'center'
    if ('fontStretch' in x) x.fontStretch = 'condensed'
    x.font = `800 150px ${font()}`
    x.fillText(label, 128, 180, 230)
    return new THREE.ShaderMaterial({
      uniforms: { ...shared, uMap: { value: new THREE.CanvasTexture(c) } },
      vertexShader: 'varying vec3 vNor, vPos; varying vec2 vUv; void main() { vUv = uv; vNor = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vPos = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `varying vec3 vNor, vPos; varying vec2 vUv; uniform sampler2D uMap; ${NIGHT}
        void main() {
          vec3 n = normalize(vNor);
          float ink = texture2D(uMap, vUv).a * step(n.y, 0.5);
          vec2 e = min(vUv, 1.0 - vUv); float rim = smoothstep(0.022, 0.012, min(e.x, e.y));
          vec3 c = vec3(0.012, 0.028, 0.085) * (0.5 + 0.8 * max(n.y, 0.0) + 0.6 * max(n.z, 0.0));
          c = mix(c, vec3(0.75, 0.83, 1.0), ink) + vec3(0.05, 0.20, 0.8) * rim;
          gl_FragColor = vec4(c * (0.12 + uLight), 1.0);
          #include <colorspace_fragment>
        }`,
    })
  }
  const spin: THREE.Object3D[] = []
  const one = (x: number, z: number, high: number, size: number, tint: [number, number, number], label: string, wide: number) => {
    const block = new THREE.Mesh(new THREE.BoxGeometry(1.15, high, 1.15), plinth(label))
    block.position.set(x, high / 2, z)
    const cup = new THREE.Group()
    const m = metal(tint)
    cup.add(new THREE.Mesh(bowl(wide), m))
    for (const s of [1, -1]) {
      const arm = new THREE.CatmullRomCurve3([[0.44, 1.22], [0.72, 1.3], [0.82, 1.08], [0.66, 0.84], [0.42, 0.74], [0.27, 0.68]].map(([a, b]) => new THREE.Vector3(s * a! * wide, b!, 0)))
      cup.add(new THREE.Mesh(new THREE.TubeGeometry(arm, 40, 0.034, 12), m))
    }
    cup.position.set(x, high, z)
    cup.scale.setScalar(size)
    spin.push(cup)
    group.add(block, cup)
  }
  one(-0.75, 0, 1.15, 1.25, [1.0, 0.62, 0.17], '1st', 1)
  one(0.85, 0.25, 0.75, 1.05, [0.72, 0.79, 0.92], '2nd', 0.92)
  group.traverse((o) => (o.frustumCulled = false))
  group.visible = false
  return { group, spin }
}

/** Flags of Canada on poles in the lower tier. */
export function flags(shared: Uniforms) {
  const spots = [-37, -13, 11, 35].flatMap((x) => [[x, -45.5], [x, 45.5]] as const)
  const cloth = new THREE.InstancedBufferGeometry()
  const sheet = new THREE.PlaneGeometry(1, 1, 36, 14).translate(0.5, 0.5, 0)
  cloth.index = sheet.index
  cloth.setAttribute('position', sheet.getAttribute('position'))
  cloth.setAttribute('uv', sheet.getAttribute('uv'))
  cloth.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(spots.flatMap(([x, z]) => [x, 5.2, z])), 3))
  cloth.instanceCount = spots.length
  const material = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { ...shared, uMap: { value: flagTexture(512) } },
    vertexShader: `attribute vec3 at; uniform float uTime; varying vec2 vUv; varying vec3 vPos; varying float vShade; ${CLOTH}
      void main() {
        vUv = uv; float t = uTime + at.x * 0.7;
        float h = cloth(uv, t), d = (cloth(uv + vec2(0.01, 0.0), t) - h) * 100.0;
        vShade = 0.72 + clamp(d * 0.045, -0.5, 0.45);
        vec3 p = at + vec3(uv.x * 7.0, (uv.y - 0.5) * 3.5 + 3.0 - uv.x * 0.5, h * 0.5 * uv.x);
        vPos = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `varying vec2 vUv; varying vec3 vPos; varying float vShade; uniform sampler2D uMap; ${NIGHT}
      void main() {
        /* Seen from the far side a flag reads the same way round. */
        vec3 c = texture2D(uMap, vUv).rgb * vShade * (0.03 + 0.34 * uLight);
        gl_FragColor = vec4(haze(c, distance(cameraPosition, vPos)), 1.0);
        #include <colorspace_fragment>
      }`,
  })
  const poles = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.07, 0.07, 8.4, 6),
    new THREE.ShaderMaterial({
      uniforms: shared,
      vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uLight; void main() { gl_FragColor = vec4(vec3(0.42, 0.5, 0.66) * (0.1 + 0.6 * uLight), 1.0); }',
    }),
    spots.length,
  )
  spots.forEach(([x, z], i) => poles.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, 5.8, z)))
  return { cloth, material, poles }
}

/** Dust in the floodlights. It wraps around the camera, so there is always some nearby. */
export function dust(shared: Uniforms, count: number) {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
  g.setAttribute('seed', new THREE.BufferAttribute(seeds(count, 127.1), 4))
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { ...shared, uPx: { value: 900 } },
    vertexShader: `attribute vec4 seed; uniform float uTime, uPx, uLight; varying float vA;
      void main() {
        const float S = 26.0;
        vec3 drift = vec3(uTime * 0.22, uTime * 0.09, sin(uTime * 0.3 + seed.w * 20.0) * 0.5);
        vec3 p = mod(seed.xyz * S + drift - cameraPosition, S) - S * 0.5 + cameraPosition;
        vec4 v = viewMatrix * vec4(p, 1.0);
        float d = -v.z;
        vA = smoothstep(0.8, 3.0, d) * smoothstep(13.0, 7.0, d) * uLight * (0.35 + 0.65 * seed.w) * step(0.03, p.y);
        gl_Position = projectionMatrix * v; gl_PointSize = clamp(uPx * (0.02 + seed.w * 0.03) / max(d, 0.1), 1.0, 14.0);
      }`,
    fragmentShader: 'varying float vA; void main() { float r = length(gl_PointCoord * 2.0 - 1.0); gl_FragColor = vec4(vec3(0.5, 0.68, 1.0) * pow(max(1.0 - r, 0.0), 2.0) * vA * 0.5, 1.0); }',
  })
  return { geometry: g, material }
}

/** Paper falling over the trophies, and over the goal when one goes in. */
export function confetti(shared: Uniforms, count: number) {
  const g = new THREE.InstancedBufferGeometry()
  const bit = new THREE.PlaneGeometry(0.1, 0.055)
  g.index = bit.index
  g.setAttribute('position', bit.getAttribute('position'))
  g.setAttribute('seed', new THREE.InstancedBufferAttribute(seeds(count, 78.23), 4))
  g.instanceCount = count
  const material = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, transparent: true, depthWrite: false,
    uniforms: { ...shared, uAt: { value: new THREE.Vector3() }, uSize: { value: new THREE.Vector3(9, 6, 7) }, uAmount: { value: 0 } },
    vertexShader: `attribute vec4 seed; uniform float uTime, uAmount; uniform vec3 uAt, uSize; varying vec3 vC; varying float vA;
      void main() {
        float life = fract(seed.w + uTime * (0.07 + seed.x * 0.06));
        vec3 p = uAt + vec3((seed.x - 0.5) * uSize.x + sin(uTime * 1.3 + seed.y * 20.0) * 0.35, (1.0 - life) * uSize.y, (seed.z - 0.5) * uSize.z);
        float a = uTime * (2.0 + seed.y * 4.0) + seed.x * 6.28, b = uTime * (1.5 + seed.z * 3.0) + seed.w * 6.28;
        vec3 q = position; q = vec3(q.x, q.y * cos(a), q.y * sin(a)); q = vec3(q.x * cos(b) + q.z * sin(b), q.y, q.z * cos(b) - q.x * sin(b));
        vC = (seed.y < 0.3 ? vec3(0.95, 0.62, 0.18) : seed.y < 0.55 ? vec3(0.9) : seed.y < 0.8 ? vec3(0.08, 0.28, 1.0) : vec3(0.78, 0.02, 0.05)) * (0.35 + 0.65 * abs(cos(a)));
        vA = step(seed.x * 0.98 + 0.01, uAmount) * smoothstep(0.0, 0.08, life) * smoothstep(1.0, 0.93, life);
        gl_Position = projectionMatrix * viewMatrix * vec4(p + q, 1.0);
      }`,
    fragmentShader: `varying vec3 vC; varying float vA; uniform float uLight; void main() { if (vA < 0.01) discard; gl_FragColor = vec4(vC * (0.15 + 0.85 * uLight), vA);
      #include <colorspace_fragment>
      }`,
  })
  return { geometry: g, material }
}
