/** Seconds into the walkout. Kept apart from the 3D code, so the page can read it without loading that. */

/** The card lands. */
export const REVEAL = 4
/** Everything has settled. */
export const END = 5.4

/** How much closer the card is than its place on the stage. The back is all small print, so it comes up to the reader. */
export const near = (degrees: number) => 1 + 0.42 * ((1 - Math.cos((degrees * Math.PI) / 180)) / 2) ** 2
