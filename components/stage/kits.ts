import * as THREE from 'three'

/**
 * What is printed on the shirts: the marks across the chest and the patches on the sleeves.
 * The cloth itself (stripes, trim, shorts) is painted in the shader, so it stays sharp close up.
 *
 * One sheet, four units wide and three high. The two fronts take two units each way, 40 cm square.
 * The four patches below them take one: Ater's right and left sleeve, then the Bugs' right and left.
 */
type Pen = CanvasRenderingContext2D
const SERIF = 'Georgia, "Times New Roman", "DejaVu Serif", serif'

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

const swoosh = (x: Pen, colour: string) =>
  fill(x, colour, 'M.5 -.175L-.232.137C-.293.162-.344.175-.385.175-.432.175-.465.159-.486.126-.5.105-.503.078-.498.046-.493.014-.478-.021-.455-.057-.435-.087-.403-.126-.359-.174A.255.255 0 0 0-.392-.097C-.403-.047-.393-.011-.36.012-.345.023-.323.028-.296.028-.274.028-.25.025-.223.018Z')

/** Three slanted bars, cut off level at the foot, with the name below. */
const bars = (x: Pen, colour: string) => {
  fill(x, colour, 'M-.5.08L-.3-.04-.19.15V.2H-.43ZM-.24-.15L-.04-.27.2.15V.2H-.04ZM.02-.38L.22-.5.6.15V.2H.35Z')
  words(x, colour, '800 .22px Arial, sans-serif', 'adidas', 0.04, 0.37, 0.92)
}

const barcelona = (x: Pen) => {
  const edge = new Path2D('M-.46-.42Q-.4-.33-.3-.4-.14-.53 0-.42 .14-.53.3-.4.4-.33.46-.42.56-.2.44-.06.52.3 0 .56-.52.3-.44-.06-.56-.2-.46-.42Z')
  x.save()
  fill(x, '#f3c332', edge)
  x.clip(edge)
  x.fillStyle = '#ffffff'
  x.fillRect(-0.43, -0.37, 0.42, 0.32)
  x.fillStyle = '#d3132f'
  x.fillRect(-0.27, -0.37, 0.09, 0.32)
  x.fillRect(-0.43, -0.25, 0.42, 0.08)
  for (let i = 0; i < 4; i++) x.fillRect(0.05 + i * 0.1, -0.37, 0.05, 0.32)
  for (let i = 0; i < 7; i++) {
    x.fillStyle = i % 2 ? '#a50f3c' : '#143a9a'
    x.fillRect(-0.39 + i * 0.112, 0.1, 0.113, 0.4)
  }
  x.restore()
  words(x, '#1a1a1a', '800 .15px Arial, sans-serif', 'F C B', 0, 0.03, 0.5)
  disc(x, '#f3c332', 0.115, 0, 0.29)
  x.strokeStyle = '#5a3a06'
  x.lineWidth = 0.02
  x.beginPath()
  x.arc(0, 0.29, 0.06, 0, Math.PI * 2)
  x.moveTo(-0.11, 0.29)
  x.lineTo(0.11, 0.29)
  x.stroke()
  x.strokeStyle = '#7a1030'
  x.lineWidth = 0.022
  x.stroke(edge)
}

const madrid = (x: Pen) => {
  // The crown.
  fill(x, '#e4b22e', 'M-.27-.3L-.36-.52-.18-.45-.1-.6 0-.48 .1-.6.18-.45.36-.52.27-.3Z')
  for (const [cx, cy] of [[-0.36, -0.53], [-0.1, -0.61], [0.1, -0.61], [0.36, -0.53]] as const) disc(x, '#c8203a', 0.035, cx, cy)
  fill(x, '#c8203a', 'M-.25-.33H.25V-.28H-.25Z')
  disc(x, '#e4b22e', 0.42, 0, 0.12)
  disc(x, '#ffffff', 0.35, 0, 0.12)
  x.save()
  x.beginPath()
  x.arc(0, 0.12, 0.35, 0, Math.PI * 2)
  x.clip()
  fill(x, '#2a5cc4', 'M-.4-.12L-.26-.26.42.36.28.5Z')
  x.restore()
  x.lineJoin = 'round'
  x.strokeStyle = '#d49d17'
  x.lineWidth = 0.065
  x.stroke(new Path2D('M-.2.32V-.05L0 .17.2-.05V.32M.17.02A.22.22 0 1 0 .17.24M-.07.36V-.1H.12M-.07.1H.08'))
}

/** The gold badge of world champions. */
const champions = (x: Pen) => {
  fill(x, '#d7a62c', 'M-.4-.5H.4V.2Q.4.42 0 .55-.4.42-.4.2Z')
  fill(x, '#8a6310', 'M-.33-.43H.33V.18Q.33.36 0 .47-.33.36-.33.18Z')
  fill(x, '#f6dc8a', 'M-.12-.34H.12Q.2-.12.06.02L.05.16H.15V.24H-.15V.16H-.05L-.06.02Q-.2-.12-.12-.34Z')
  words(x, '#f6dc8a', '800 .13px Arial, sans-serif', 'FIFA', 0, 0.33, 0.32)
}

const league = (x: Pen) => {
  fill(x, '#ffffff', 'M-.42-.42H.42V.42H-.42Z')
  fill(x, '#1a4fa0', 'M-.36-.36L.02-.36-.2.1H-.36Z')
  fill(x, '#e5262f', 'M.08-.36H.36V-.02L-.06.1Z')
  fill(x, '#f6c515', 'M.36.05V.1L-.1.16Z')
  words(x, '#1b2440', '800 .24px Arial, sans-serif', 'LFP', 0, 0.28, 0.6)
}

/** A ball made of stars. */
const starball = (x: Pen) => {
  disc(x, '#1c2766', 0.46)
  disc(x, '#ffffff', 0.41)
  const star = (cx: number, cy: number, r: number, spin: number) => {
    x.fillStyle = '#1c2766'
    x.beginPath()
    for (let i = 0; i < 10; i++) {
      const a = spin + (i * Math.PI) / 5
      const k = i % 2 ? r * 0.42 : r
      x.lineTo(cx + Math.sin(a) * k, cy - Math.cos(a) * k)
    }
    x.fill()
  }
  star(0, 0, 0.17, 0)
  for (let i = 0; i < 5; i++) star(Math.sin((i * Math.PI) / 2.5 + 0.63) * 0.29, -Math.cos((i * Math.PI) / 2.5 + 0.63) * 0.29, 0.14, i * 1.257 + 0.63 + Math.PI)
}

export function printed(lite: boolean) {
  const unit = lite ? 256 : 512
  const c = document.createElement('canvas')
  c.width = unit * 4
  c.height = unit * 3
  const x = c.getContext('2d')!
  x.scale(unit / 512, unit / 512)

  // Ater, in Barcelona's stripes.
  x.save()
  x.beginPath()
  x.moveTo(440, 160)
  x.lineTo(584, 160)
  x.lineTo(552, 262)
  x.lineTo(472, 262)
  x.clip()
  for (let i = 0; i < 9; i++) {
    x.fillStyle = i % 2 ? '#c4122e' : '#ffc91f'
    x.fillRect(440 + i * 16, 160, 16, 110)
  }
  x.restore()
  at(x, 312, 350, 214, () => swoosh(x, '#ffcf24'))
  at(x, 706, 344, 204, () => barcelona(x))
  words(x, '#ffffff', `500 190px ${SERIF}`, 'QATAR', 512, 545, 590)
  words(x, '#ffffff', `500 112px ${SERIF}`, 'AIRWAYS', 540, 672, 440)

  // The Bugs, in Real Madrid's white.
  at(x, 1024 + 318, 344, 172, () => bars(x, '#1d2450'))
  at(x, 1024 + 706, 346, 204, () => madrid(x))
  at(x, 1024 + 512, 292, 138, () => champions(x))
  words(x, '#1d2450', `italic 700 104px ${SERIF}`, 'Fly', 1024 + 330, 500, 130)
  words(x, '#1d2450', `700 178px ${SERIF}`, 'Emirates', 1024 + 512, 612, 600)

  at(x, 256, 1280, 420, () => league(x))
  at(x, 768, 1280, 420, () => words(x, '#ffffff', '900 .42px Arial, sans-serif', 'beIN', 0, 0, 0.94))
  at(x, 1280, 1280, 440, () => starball(x))
  at(x, 1792, 1280, 400, () => {
    fill(x, '#1c2766', 'M-.5-.26H.5V.26H-.5Z')
    words(x, '#ffffff', '900 .24px Arial, sans-serif', 'RESPECT', 0, 0.01, 0.84)
  })

  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  // The edges of the marks mix with the cloth and not with black.
  t.premultiplyAlpha = true
  t.anisotropy = 8
  return t
}
