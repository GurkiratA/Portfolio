/** Where each name goes in the line-up: beside its own player, and never over another name or the words above. All in pixels. */
export type Name = {
  slug: string
  /** The player's feet. */
  x: number
  y: number
  wide: number
  high: number
  /** Close to the goal they attack, a name on the right would cover it. */
  deep: boolean
  /** On the left of the player last time. */
  left: boolean
}
export type Place = { slug: string; left: boolean; x: number; y: number }

/** From the player to the edge of the name, and from their feet down to its bottom edge. */
export const BESIDE = 45.6
export const BELOW = 14.4
const GAP = 5
const ROUNDS = 12

/** `words` is the bottom right corner of the text at the top left. */
export function placeNames(names: Name[], width: number, words: { x: number; y: number }): Place[] {
  const boxes = names
    .map((n) => {
      // Turning back takes more room than turning, so that no name flickers between the sides.
      const left = n.deep || n.x + BESIDE + n.wide > width - (n.left ? 60 : 8)
      return { slug: n.slug, left, x: left ? n.x - BESIDE - n.wide : n.x + BESIDE, y: n.y + BELOW - n.high, wide: n.wide, high: n.high }
    })
    .sort((a, b) => a.y - b.y)
  // Two names about to meet move apart, each by half, and begin before they touch.
  for (let round = 0; round < ROUNDS; round++) {
    boxes.forEach((b, i) => {
      for (const a of boxes.slice(0, i)) {
        const across = Math.min(a.x + a.wide, b.x + b.wide) - Math.max(a.x, b.x)
        const down = a.y + a.high + GAP - b.y
        if (down <= 0 || across <= -28) continue
        const by = (down * Math.min(1, (across + 28) / 24)) / 2
        a.y -= by
        b.y += by
      }
    })
    for (const b of boxes) b.y += Math.max(0, words.y + GAP - b.y) * Math.min(1, Math.max(0, (words.x + 28 - b.x) / 24))
  }
  return boxes.map(({ slug, left, x, y }) => ({ slug, left, x, y }))
}
