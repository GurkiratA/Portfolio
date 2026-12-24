/** Things that hang in the air: flags, dust and confetti. */
import * as THREE from 'three'
import { CLOTH, flagTexture } from './flag'
import { NIGHT, type Uniforms } from './ground'

const seeds = (n: number, k: number) => new Float32Array(n * 4).map((_, i) => ((Math.sin(i * k + 2.1) * 43758.5453) % 1 + 1) % 1)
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
        c = sun(c, 2.0);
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
    uniforms: { ...shared, uAt: { value: new THREE.Vector3() }, uSize: { value: new THREE.Vector3(9, 6, 7) }, uAmount: { value: 0 }, uBit: { value: 1 } },
    vertexShader: `attribute vec4 seed; uniform float uTime, uAmount, uBit; uniform vec3 uAt, uSize; varying vec3 vC; varying float vA;
      void main() {
        float life = fract(seed.w + uTime * (0.07 + seed.x * 0.06));
        vec3 p = uAt + vec3((seed.x - 0.5) * uSize.x + sin(uTime * 1.3 + seed.y * 20.0) * 0.35, (1.0 - life) * uSize.y, (seed.z - 0.5) * uSize.z);
        float a = uTime * (2.0 + seed.y * 4.0) + seed.x * 6.28, b = uTime * (1.5 + seed.z * 3.0) + seed.w * 6.28;
        vec3 q = position; q = vec3(q.x, q.y * cos(a), q.y * sin(a)); q = vec3(q.x * cos(b) + q.z * sin(b), q.y, q.z * cos(b) - q.x * sin(b));
        vC = (seed.y < 0.3 ? vec3(0.95, 0.62, 0.18) : seed.y < 0.55 ? vec3(0.9) : seed.y < 0.8 ? vec3(0.08, 0.28, 1.0) : vec3(0.78, 0.02, 0.05)) * (0.35 + 0.65 * abs(cos(a)));
        vA = step(seed.x * 0.98 + 0.01, uAmount) * smoothstep(0.0, 0.08, life) * smoothstep(1.0, 0.93, life);
        gl_Position = projectionMatrix * viewMatrix * vec4(p + q * uBit, 1.0);
      }`,
    fragmentShader: `varying vec3 vC; varying float vA; uniform float uLight; void main() { if (vA < 0.01) discard; gl_FragColor = vec4(vC * (0.15 + 0.85 * uLight), vA);
      #include <colorspace_fragment>
      }`,
  })
  return { geometry: g, material }
}

/** A small flag at each corner of the pitch. */
export function corners(shared: Uniforms) {
  const position: number[] = []
  const kind: number[] = []
  for (const x of [-52.5, 52.5]) for (const z of [-34, 34]) {
    const quad = (pts: number[][], k: number) => {
      for (const i of [0, 1, 2, 0, 2, 3]) position.push(...(pts[i] as [number, number, number]))
      for (let i = 0; i < 6; i++) kind.push(k)
    }
    quad([[x - 0.025, 0, z], [x + 0.025, 0, z], [x + 0.025, 1.6, z], [x - 0.025, 1.6, z]], 0)
    quad([[x, 0, z - 0.025], [x, 0, z + 0.025], [x, 1.6, z + 0.025], [x, 1.6, z - 0.025]], 0)
    const s = -Math.sign(x)
    quad([[x, 1.2, z], [x + s * 0.45, 1.25, z], [x + s * 0.45, 1.55, z], [x, 1.6, z]], 1)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  g.setAttribute('kind', new THREE.Float32BufferAttribute(kind, 1))
  const material = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: shared,
    vertexShader: 'attribute float kind; varying float vK; uniform float uTime; void main() { vK = kind; vec3 p = position; float far_ = kind * (52.5 - abs(p.x)); p.z += sin(uTime * 4.0 + far_ * 9.0) * 0.16 * far_; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }',
    fragmentShader: 'varying float vK; uniform float uLight; void main() { gl_FragColor = vec4(mix(vec3(0.8, 0.85, 0.95), vec3(0.72, 0.04, 0.08), vK) * (0.1 + 0.8 * uLight), 1.0); }',
  })
  return { geometry: g, material }
}
