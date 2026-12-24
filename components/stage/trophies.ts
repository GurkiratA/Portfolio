/** First and second place: a gold globe lifted by two figures, and a silver cup with big handles. Original models, with no badges or lettering. */
import * as THREE from 'three'
import { NIGHT, type Uniforms } from './ground'

const METAL = `
  /* What polished metal sees from the pitch: grass, a bright crowd line, a ring of lamps, and two long soft lights. */
  vec3 around(vec3 r) {
    float a = atan(r.z, r.x);
    vec3 c = mix(vec3(0.006, 0.050, 0.022), vec3(0.012, 0.025, 0.075), smoothstep(-0.12, 0.02, r.y));
    float seats = smoothstep(-0.02, 0.08, r.y) * smoothstep(0.42, 0.2, r.y);
    c += seats * (0.05 + 0.16 * pow(noise(vec2(a * 34.0, r.y * 46.0)), 2.0)) * vec3(0.75, 0.85, 1.1);
    c += smoothstep(0.42, 0.62, r.y) * vec3(0.16, 0.20, 0.34);
    float lamp = pow(0.5 + 0.5 * cos(a * 13.0), 8.0) * smoothstep(0.07, 0.02, abs(r.y - 0.47));
    c += lamp * 3.2;
    c += vec3(1.0, 0.97, 0.92) * 1.7 * smoothstep(0.965, 0.995, dot(normalize(vec3(r.x, r.y * 0.32, r.z)), normalize(vec3(-0.62, 0.12, 0.78))));
    c += vec3(0.62, 0.78, 1.0) * 1.2 * smoothstep(0.975, 0.997, dot(normalize(vec3(r.x, r.y * 0.3, r.z)), normalize(vec3(0.93, 0.05, 0.30))));
    return c;
  }`

/** A surface wound round the y axis, whose radius may change with the angle. */
function wound(rows: number, cols: number, at: (v: number, a: number) => readonly [r: number, y: number]) {
  const position: number[] = []
  const index: number[] = []
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
    const a = (i / cols) * Math.PI * 2
    const [r, y] = at(j / rows, a)
    position.push(Math.cos(a) * r, y, Math.sin(a) * r)
    if (j < rows && i < cols) {
      const o = j * (cols + 1) + i
      index.push(o, o + cols + 1, o + 1, o + 1, o + cols + 1, o + cols + 2)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  // Close the crease where the first and last columns meet.
  const n = g.getAttribute('normal') as THREE.BufferAttribute
  for (let j = 0; j <= rows; j++) {
    const [p, q] = [j * (cols + 1), j * (cols + 1) + cols]
    const m = new THREE.Vector3().fromBufferAttribute(n, p).add(new THREE.Vector3().fromBufferAttribute(n, q)).normalize()
    n.setXYZ(p, m.x, m.y, m.z)
    n.setXYZ(q, m.x, m.y, m.z)
  }
  return g
}

const curve = (points: [number, number][], tension = 0.4) => {
  const c = new THREE.CatmullRomCurve3(points.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, 'catmullrom', tension)
  const line = c.getPoints(160)
  return (v: number) => {
    const p = line[Math.min(160, Math.round(v * 160))]!
    return [Math.max(0, p.x), p.y] as const
  }
}
const ramp = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export function* trophies(shared: Uniforms) {
  const group = new THREE.Group()
  const metal = (tint: [number, number, number], kind: number) => new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { ...shared, uTint: { value: new THREE.Vector3(...tint) }, uKind: { value: kind } },
    vertexShader: 'varying vec3 vObj, vNor, vPos; void main() { vObj = position; vNor = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vPos = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vObj, vNor, vPos; uniform vec3 uTint; uniform float uKind; ${NIGHT} ${METAL}
      void main() {
        vec3 n = normalize(vNor), v = normalize(cameraPosition - vPos); if (dot(n, v) < 0.0) n = -n;
        vec3 tint = uTint; float dull = 0.0;
        if (uKind > 1.5) {
          /* The globe: land stands a little proud of the sea, and is left rougher. */
          vec3 o = normalize(vObj); vec2 m = vec2(atan(o.z, o.x) * 1.6, o.y * 2.6);
          float h = noise(m * 1.5 + 3.1) * 0.65 + noise(m * 4.0 + 8.0) * 0.25 + noise(m * 11.0) * 0.1;
          float land = smoothstep(0.50, 0.54, h);
          vec2 g = vec2(dFdx(land), dFdy(land));
          n = normalize(n - (normalize(dFdx(vPos)) * g.x + normalize(dFdy(vPos)) * g.y) * 0.8);
          n = normalize(n + (vec3(noise(m * 40.0), noise(m * 40.0 + 9.0), noise(m * 40.0 + 21.0)) - 0.5) * 0.35 * land);
          dull = land * 0.35;
        }
        vec3 r = reflect(-v, n);
        float f = pow(1.0 - max(dot(n, v), 0.0), 4.0);
        vec3 seen = mix(around(r), (around(n) + around(normalize(r + vec3(0.2, 0.3, 0.1)))) * 0.5, dull + 0.12);
        vec3 c = mix(tint, vec3(1.0), f * 0.5) * (seen + 0.05) * (0.10 + 1.0 * uLight);
        c += tint * (uKind > 0.5 ? 1.0 : 0.38) * (0.10 + 0.42 * max(dot(n, normalize(vec3(-0.45, 0.6, 0.65))), 0.0)) * uLight;
        if (uKind > 0.5 && uKind < 1.5) {
          /* Two bands of green stone in the base. */
          float stone = max(smoothstep(0.004, 0.0, abs(vObj.y - 0.062) - 0.019), smoothstep(0.004, 0.0, abs(vObj.y - 0.128) - 0.019)) * step(0.1, length(vObj.xz));
          float vein = noise(vec2(atan(vObj.z, vObj.x) * 9.0, vObj.y * 160.0) + noise(vObj.xz * 40.0) * 2.0);
          vec3 green = mix(vec3(0.002, 0.075, 0.034), vec3(0.012, 0.26, 0.12), vein) * (0.15 + 0.9 * max(dot(n, normalize(vec3(-0.4, 0.5, 0.75))), 0.0)) * uLight + around(r) * 0.07 * uLight;
          c = mix(c, green, stone);
        }
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  })
  const tube = (points: THREE.Vector3[], r: (t: number) => number, flat = 1) => {
    const path = new THREE.CatmullRomCurve3(points)
    const g = new THREE.TubeGeometry(path, 72, 1, 16)
    // Taper it: move every ring in or out from the middle of the tube.
    const p = g.getAttribute('position') as THREE.BufferAttribute
    const v = new THREE.Vector3()
    for (let i = 0; i <= 72; i++) {
      const mid = path.getPointAt(i / 72)
      for (let j = 0; j <= 16; j++) {
        const k = i * 17 + j
        v.fromBufferAttribute(p, k).sub(mid).multiplyScalar(r(i / 72))
        p.setXYZ(k, mid.x + v.x, mid.y + v.y, mid.z + v.z * flat)
      }
    }
    g.computeVertexNormals()
    return g
  }

  // Gold: a stepped base, robes that wind upward, and two figures reaching round a globe.
  const gold: [number, number, number] = [1.0, 0.60, 0.16]
  const winner = new THREE.Group()
  const gilt = metal(gold, 1)
  const base = curve([[0, 0], [0.18, 0], [0.186, 0.02], [0.183, 0.04], [0.18, 0.09], [0.176, 0.15], [0.168, 0.165], [0.15, 0.175], [0.14, 0.2]], 0.1)
  yield
  winner.add(new THREE.Mesh(wound(160, 72, (v) => base(v)), gilt))
  const outline = curve([[0.142, 0.17], [0.118, 0.26], [0.095, 0.37], [0.088, 0.46], [0.098, 0.56], [0.122, 0.65], [0.148, 0.73], [0.15, 0.8], [0.1, 0.86]])
  yield
  winner.add(new THREE.Mesh(wound(160, 160, (v, a) => {
    const [r, y] = outline(v)
    const free = ramp(0.17, 0.3, y)
    const wind = a - y * 6.2
    // Two bodies back to back, with folds of cloth between them.
    const pair = Math.cos(wind * 2)
    const folds = Math.sin(wind * 6 + Math.sin(y * 16) * 0.7) * 0.07 + Math.sin(wind * 11 - y * 9) * 0.028
    return [r * (1 + free * (0.24 * pair * (0.7 + 0.5 * y) + folds * ramp(0.86, 0.6, y))), y]
  }), gilt))
  const globe = new THREE.Vector3(0, 0.93, 0)
  const R = 0.2
  const world = new THREE.Mesh(new THREE.SphereGeometry(R, 72, 48), metal(gold, 2))
  world.position.copy(globe)
  winner.add(world)
  for (const s of [0, Math.PI]) {
    const turn = s + 0.55
    const on = (lat: number, lon: number, out: number) => new THREE.Vector3(Math.cos(lat) * Math.cos(lon + turn) * R * out, Math.sin(lat) * R * out + globe.y, Math.cos(lat) * Math.sin(lon + turn) * R * out)
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.034, 28, 20).scale(0.92, 1.2, 1), gilt)
    head.position.copy(on(-0.72, 0, 1.2))
    winner.add(head)
    // One arm passes low round the globe and the other reaches over it.
    const thin = (a: number, b: number) => (t: number) => a + (b - a) * t
    yield
    winner.add(new THREE.Mesh(tube([on(-1.05, -0.35, 1.02), on(-0.62, -0.7, 1.1), on(-0.15, -0.95, 1.07), on(0.32, -1.05, 1.03)], thin(0.034, 0.013)), gilt))
    yield
    winner.add(new THREE.Mesh(tube([on(-1.05, 0.35, 1.02), on(-0.62, 0.72, 1.1), on(-0.3, 1.2, 1.07), on(-0.1, 1.7, 1.03)], thin(0.034, 0.013)), gilt))
    yield
    winner.add(new THREE.Mesh(tube([on(-1.0, -0.4, 0.9), on(-0.86, 0, 1.0), on(-1.0, 0.4, 0.9)], () => 0.042), gilt))
  }

  // Silver: a tall urn on a small foot, with handles wider than the cup.
  const silver: [number, number, number] = [0.82, 0.87, 0.96]
  const runner = new THREE.Group()
  const steel = metal(silver, 0)
  const urn = curve([[0, 0], [0.165, 0], [0.17, 0.018], [0.155, 0.035], [0.12, 0.05], [0.075, 0.085], [0.058, 0.125], [0.07, 0.15], [0.062, 0.17], [0.12, 0.205], [0.21, 0.28], [0.252, 0.38], [0.258, 0.48], [0.242, 0.58], [0.216, 0.66], [0.206, 0.76], [0.208, 0.88], [0.222, 1.0], [0.25, 1.065], [0.244, 1.075], [0.215, 1.02], [0.196, 0.85], [0.19, 0.7], [0, 0.55]])
  yield
  runner.add(new THREE.Mesh(wound(160, 96, (v) => urn(v)), steel))
  for (const [y, r] of [[0.675, 0.216], [0.955, 0.219]] as const) {
    const bead = new THREE.Mesh(new THREE.TorusGeometry(r, 0.006, 10, 80).rotateX(Math.PI / 2), steel)
    bead.position.y = y
    runner.add(bead)
  }
  for (const s of [1, -1]) {
    const ear = [[0.21, 0.95], [0.262, 1.02], [0.35, 1.085], [0.44, 1.06], [0.472, 0.94], [0.45, 0.79], [0.39, 0.63], [0.32, 0.5], [0.24, 0.415]].map(([x, y]) => new THREE.Vector3(s * x!, y!, 0))
    yield
    runner.add(new THREE.Mesh(tube(ear, (t) => 0.017 + 0.009 * Math.sin(t * Math.PI), 1.7), steel))
  }

  const plinth = (label: string) => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const x = c.getContext('2d')!
    x.fillStyle = '#fff'
    x.textAlign = 'center'
    if ('fontStretch' in x) x.fontStretch = 'condensed'
    x.font = `800 150px ${getComputedStyle(document.body).fontFamily}`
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
          /* The trophy stands in its own shadow. */
          if (n.y > 0.5) c *= 0.25 + 0.75 * smoothstep(0.1, 0.42, length(vUv - 0.5));
          c = mix(c, vec3(0.75, 0.83, 1.0), ink) + vec3(0.05, 0.20, 0.8) * rim;
          gl_FragColor = vec4(c * (0.12 + uLight), 1.0);
          #include <colorspace_fragment>
        }`,
    })
  }
  const spin: THREE.Object3D[] = []
  const stand = (cup: THREE.Group, x: number, z: number, high: number, size: number, label: string) => {
    const block = new THREE.Mesh(new THREE.BoxGeometry(1.15, high, 1.15), plinth(label))
    block.position.set(x, high / 2, z)
    cup.position.set(x, high, z)
    cup.scale.setScalar(size)
    spin.push(cup)
    group.add(block, cup)
  }
  stand(winner, -0.75, 0, 1.05, 1.62, '1st')
  stand(runner, 0.95, 0.25, 0.7, 1.5, '2nd')
  group.traverse((o) => (o.frustumCulled = false))
  group.visible = false
  return { group, spin }
}
