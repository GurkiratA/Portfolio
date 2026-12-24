import * as THREE from 'three'

/**
 * What is printed on the front of the shirts: each team's own name and badge, drawn for this site.
 * The cloth itself (stripes, trim, shorts) is painted in the shader, so it stays sharp close up.
 *
 * One sheet, four units wide and two high. Ater's front is on the left and the Bugs' on the right, each 40 cm square.
 */
type Pen = CanvasRenderingContext2D

const at = (x: Pen, px: number, py: number, size: number, draw: () => void) => {
  x.save()
  x.translate(px, py)
  x.scale(size, size)
  draw()
  x.restore()
}
const fill = (x: Pen, colour: string, path: string | Path2D) => {
  x.fillStyle = colour
  x.fill(typeof path === 'string' ? new Path2D(path) : path)
}
const disc = (x: Pen, colour: string, r: number, cx = 0, cy = 0) => {
  x.fillStyle = colour
  x.beginPath()
  x.arc(cx, cy, r, 0, Math.PI * 2)
  x.fill()
}
const words = (x: Pen, colour: string, font: string, text: string, px: number, py: number, wide: number) => {
  x.fillStyle = colour
  x.font = font
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  // Always as wide as asked, whatever typeface the visitor's computer has.
  const k = wide / x.measureText(text).width
  x.save()
  x.translate(px, py)
  x.scale(k, 1)
  x.fillText(text, 0, 0)
  x.restore()
}

/** A round badge with a gold rim and a ball in the middle. */
const ater = (x: Pen) => {
  disc(x, '#f3c332', 0.5)
  disc(x, '#101c58', 0.44)
  disc(x, '#ffffff', 0.27)
  const five = (cx: number, cy: number, r: number, spin: number) => {
    x.beginPath()
    for (let i = 0; i < 5; i++) x.lineTo(cx + Math.sin(spin + i * 1.2566) * r, cy - Math.cos(spin + i * 1.2566) * r)
    x.fill()
  }
  x.save()
  x.beginPath()
  x.arc(0, 0, 0.27, 0, Math.PI * 2)
  x.clip()
  x.fillStyle = '#101c58'
  five(0, 0, 0.1, 0)
  for (let i = 0; i < 5; i++) five(Math.sin(i * 1.2566) * 0.27, -Math.cos(i * 1.2566) * 0.27, 0.1, i * 1.2566 + Math.PI)
  x.restore()
}

/** A beetle on a shield. */
const bug = (x: Pen) => {
  const shield = 'M-.42-.46H.42V.1Q.42.4 0 .56-.42.4-.42.1Z'
  fill(x, '#1d2450', shield)
  x.strokeStyle = '#ffffff'
  x.lineWidth = 0.05
  x.lineCap = 'round'
  x.stroke(new Path2D('M-.14-.1L-.3-.2M-.16.05H-.32M-.14.18L-.28.3M.14-.1L.3-.2M.16.05H.32M.14.18L.28.3M-.05-.24L-.13-.36M.05-.24L.13-.36'))
  disc(x, '#ffffff', 0.1, 0, -0.19)
  x.beginPath()
  x.ellipse(0, 0.07, 0.17, 0.23, 0, 0, Math.PI * 2)
  x.fill()
  x.strokeStyle = '#1d2450'
  x.lineWidth = 0.035
  x.stroke(new Path2D('M0-.14V.3'))
}

export function printed(lite: boolean) {
  const unit = lite ? 256 : 512
  const c = document.createElement('canvas')
  c.width = unit * 4
  c.height = unit * 2
  const x = c.getContext('2d')!
  x.scale(unit / 512, unit / 512)

  at(x, 700, 350, 190, () => ater(x))
  words(x, '#ffffff', '900 250px Arial, sans-serif', 'ATER', 512, 590, 580)
  at(x, 1024 + 700, 346, 190, () => bug(x))
  words(x, '#1d2450', '900 250px Arial, sans-serif', 'BUGS', 1024 + 512, 590, 580)

  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  // The edges of the marks mix with the cloth and not with black.
  t.premultiplyAlpha = true
  t.anisotropy = 8
  return t
}
