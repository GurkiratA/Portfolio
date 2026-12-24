import * as THREE from 'three'

// The leaf from the public-domain construction of the flag, on a 9600 by 4800 sheet.
const LEAF =
  'M4890 4430l-45-863a95 95 0 0 1 111-98l859 151-116-320a65 65 0 0 1 20-73l941-762-212-99a65 65 0 0 1-34-79l186-572-542 115a65 65 0 0 1-73-38l-105-247-423 454a65 65 0 0 1-111-57l204-1052-327 189a65 65 0 0 1-91-27l-332-652-332 652a65 65 0 0 1-91 27l-327-189 204 1052a65 65 0 0 1-111 57l-423-454-105 247a65 65 0 0 1-73 38l-542-115 186 572a65 65 0 0 1-34 79l-212 99 941 762a65 65 0 0 1 20 73l-116 320 859-151a95 95 0 0 1 111 98l-45 863z'

/** Paint the flag of Canada into a box. */
export function paintFlag(c: CanvasRenderingContext2D, x: number, y: number, w: number) {
  c.save()
  c.translate(x, y)
  c.scale(w / 9600, w / 9600)
  c.fillStyle = '#d80621'
  c.fillRect(0, 0, 9600, 4800)
  c.fillStyle = '#ffffff'
  c.fillRect(2400, 0, 4800, 4800)
  c.fillStyle = '#d80621'
  c.fill(new Path2D(LEAF))
  c.restore()
}

export function flagTexture(width: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = width / 2
  paintFlag(canvas.getContext('2d')!, 0, 0, width)
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

/** How far the cloth stands off its flat sheet. The hoist edge, at u = 0, stays still. */
export const CLOTH = `
  float cloth(vec2 uv, float t) {
    float hold = smoothstep(0.0, 0.35, uv.x);
    float a = sin(uv.x * 13.0 - t * 3.3 + uv.y * 2.4 + 0.6 * sin(uv.y * 3.0 + t)) * 0.55;
    float b = sin(uv.x * 25.0 - t * 5.2 - uv.y * 4.4) * 0.16;
    float c = sin(uv.x * 5.2 - t * 1.7 + uv.y * 3.6) * 0.6;
    return (a + b + c) * (0.15 + 0.85 * hold);
  }`
