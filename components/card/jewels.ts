/** The crest and the diamond. Both sit on the card and star in the walkout. */
import * as THREE from 'three'
import { extrude, type Keep } from './shapes'

const five = (radius: number, i: number, cx = 0, cy = 0) => [cx + Math.sin((i * Math.PI * 2) / 5) * radius, cy + Math.cos((i * Math.PI * 2) / 5) * radius] as const

/** A white enamel badge with a gold rim, three stars and a ball held in a laurel. About one unit tall. */
export function crest(keep: Keep, env: THREE.Texture, gold: THREE.Material) {
  const group = new THREE.Group()
  const add = (g: THREE.BufferGeometry, m: THREE.Material) => {
    const mesh = new THREE.Mesh(keep(g), m)
    group.add(mesh)
    return mesh
  }
  const outline = (o: number) => {
    const s = new THREE.Shape()
    s.moveTo(0, 0.54 - o)
    s.quadraticCurveTo(0.26, 0.54 - o, 0.44 - o * 0.9, 0.44 - o)
    s.bezierCurveTo(0.5 - o, 0.02, 0.36 - o, -0.33 + o * 0.4, 0, -0.56 + o * 1.25)
    s.bezierCurveTo(-0.36 + o, -0.33 + o * 0.4, -0.5 + o, 0.02, -0.44 + o * 0.9, 0.44 - o)
    s.quadraticCurveTo(-0.26, 0.54 - o, 0, 0.54 - o)
    return s
  }
  const enamel = keep(new THREE.MeshPhysicalMaterial({ color: 0xfff3da, metalness: 0.05, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08, envMap: env, envMapIntensity: 0.55, emissive: 0xfff0d0, emissiveIntensity: 0.22 }))
  const rim = outline(0)
  rim.holes.push(new THREE.Path(outline(0.075).getPoints(24).reverse()))
  add(extrude(outline(0.02), 0.06, 0.01, -0.03), gold)
  add(extrude(rim, 0.09, 0.022, -0.02), gold)
  add(extrude(outline(0.07), 0.03, 0.006, 0.03), enamel)

  // Darker gold, so the marks read against the white.
  const mark = keep(new THREE.MeshStandardMaterial({ color: 0xb07a1c, metalness: 0.85, roughness: 0.34, envMap: env, envMapIntensity: 0.9 }))
  const star = (x: number, y: number, r: number) => {
    const s = new THREE.Shape()
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5
      const d = i % 2 ? r * 0.42 : r
      s[i ? 'lineTo' : 'moveTo'](x + Math.sin(a) * d, y + Math.cos(a) * d)
    }
    s.closePath()
    add(extrude(s, 0.012, 0.006, 0.066, 1), mark)
  }
  star(0, 0.36, 0.072)
  star(-0.215, 0.315, 0.056)
  star(0.215, 0.315, 0.056)

  const R = 0.18
  const mid = 0.04
  add(new THREE.CylinderGeometry(R, R + 0.012, 0.05, 48).rotateX(Math.PI / 2).translate(0, mid, 0.075), gold)
  const seam = document.createElement('canvas')
  seam.width = seam.height = 512
  const c = seam.getContext('2d')!
  c.translate(256, 256)
  c.scale(246, -246)
  c.beginPath()
  c.arc(0, 0, 1, 0, 7)
  c.clip()
  const shine = c.createRadialGradient(-0.3, 0.4, 0.05, 0, 0, 1.05)
  shine.addColorStop(0, '#fff0bd')
  shine.addColorStop(0.45, '#e7b64c')
  shine.addColorStop(1, '#8f5c12')
  c.fillStyle = shine
  c.fillRect(-1, -1, 2, 2)
  c.fillStyle = c.strokeStyle = '#3f2705'
  c.lineWidth = 0.075
  c.lineJoin = 'round'
  c.beginPath()
  for (let i = 0; i < 5; i++) c.lineTo(...five(0.36, i))
  c.fill()
  for (let i = 0; i < 5; i++) {
    // A seam from each corner out to the next patch, and the patch itself cut off by the edge.
    c.beginPath()
    c.moveTo(...five(0.36, i))
    c.lineTo(...five(0.7, i))
    c.stroke()
    const a = (i * Math.PI * 2) / 5
    const at = (r: number, off: number) => [Math.sin(a + off) * r, Math.cos(a + off) * r] as const
    c.beginPath()
    c.moveTo(...at(0.7, 0))
    c.lineTo(...at(0.86, 0.3))
    c.lineTo(...at(1.2, 0.26))
    c.lineTo(...at(1.2, -0.26))
    c.lineTo(...at(0.86, -0.3))
    c.closePath()
    c.fill()
    c.beginPath()
    c.moveTo(...at(0.86, 0.3))
    c.lineTo(...at(0.86, (Math.PI * 2) / 5 - 0.3))
    c.stroke()
  }
  const map = keep(new THREE.CanvasTexture(seam))
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  const face = add(new THREE.CircleGeometry(R * 0.97, 48).translate(0, mid, 0.102), keep(new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false })))
  face.renderOrder = 3

  const leaf = new THREE.Shape()
  leaf.moveTo(0, 0)
  leaf.quadraticCurveTo(0.032, 0.045, 0, 0.1)
  leaf.quadraticCurveTo(-0.032, 0.045, 0, 0)
  const LEAVES = 7
  const wreath = new THREE.InstancedMesh(keep(extrude(leaf, 0.008, 0.005, 0, 1)), mark, LEAVES * 2)
  keep(wreath)
  const o = new THREE.Object3D()
  for (let i = 0; i < LEAVES; i++) {
    for (const s of [1, -1]) {
      const a = -Math.PI / 2 + s * (0.16 + i * 0.235)
      o.position.set(Math.cos(a) * 0.25, mid + Math.sin(a) * 0.25, 0.068)
      o.rotation.z = s > 0 ? a - 0.3 : a - Math.PI + 0.3
      o.scale.setScalar(1 - i * 0.045)
      o.updateMatrix()
      wreath.setMatrixAt(i * 2 + (s > 0 ? 0 : 1), o.matrix)
    }
  }
  group.add(wreath)
  return group
}

/** A clear six-sided stone, one unit in radius. Each cut face throws white or a colour, by its angle to the light. */
export function diamond(keep: Keep, time: { value: number }) {
  const cut = new THREE.CylinderGeometry(0.7, 1, 0.36, 6).rotateX(Math.PI / 2).toNonIndexed()
  cut.computeVertexNormals()
  keep(cut)
  const glass = keep(new THREE.ShaderMaterial({
    uniforms: { uTime: time },
    vertexShader: `varying vec3 vP, vView, vN;
      void main() { vP = position; vN = normalize(normalMatrix * normal); vec4 v = modelViewMatrix * vec4(position, 1.0); vView = normalize(-v.xyz); gl_Position = projectionMatrix * v; }`,
    fragmentShader: `varying vec3 vP, vView, vN; uniform float uTime;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(12.98, 78.23))) * 43758.5453); }
      vec3 rainbow(float t) { return 0.5 + 0.5 * cos(6.2832 * (t + vec3(0.0, 0.33, 0.67))); }
      /* Kite and triangle cuts in rings around the middle. */
      vec3 facets(vec2 p, float n, float seed, float tilt) {
        float a = atan(p.x, p.y) / 6.2832, r = length(p), w = a * n, id = floor(w), f = fract(w) - 0.5;
        float ring = step(0.30 + abs(f) * 0.42, r) + step(0.92 - abs(f) * 0.5, r);
        id += ring * 19.0 + (ring > 0.5 && ring < 1.5 ? step(0.0, f) * 7.0 : 0.0);
        float h = hash(vec2(id, seed)), g = hash(vec2(seed + 3.0, id));
        float lit = 0.5 + 0.5 * sin(h * 40.0 + tilt * 11.0 + uTime * (0.35 + g * 0.8));
        vec3 c = mix(vec3(0.13, 0.17, 0.30), vec3(1.0), smoothstep(0.12, 0.62, lit));
        return mix(c, rainbow(g + tilt * 0.8 + r * 0.35) * (0.45 + 0.75 * lit), step(0.52, g) * 0.6);
      }
      void main() {
        vec3 away = reflect(-vView, normalize(vN));
        float tilt = away.x * 0.9 + away.y * 0.7;
        vec3 top = facets(vP.xy, 12.0, 1.0, tilt);
        /* The far side, seen through the front, slides against it. */
        vec3 deep = facets(vP.xy * 1.35 + away.xy * 0.35, 6.0, 5.0, -tilt * 1.5);
        vec3 c = top * 0.72 + deep * 0.42;
        c += pow(max(dot(away, normalize(vec3(-0.4, 0.7, 0.75))), 0.0), 18.0) * 0.7;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  }))
  const group = new THREE.Group()
  group.add(new THREE.Mesh(cut, glass))
  return group
}
