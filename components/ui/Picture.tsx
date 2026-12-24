import type { Shot } from '@/lib/projects'
import { asset } from '@/lib/site'

/** Fill a 16:10 (or phone-shaped) frame, but never crop a picture that was made in another shape. */
export const fit = ({ width, height }: Shot) =>
  height > width || Math.abs(width / height - 1.6) < 0.03 ? 'object-cover object-top' : 'object-contain'

/** What shows beside a picture that doesn't fill its frame. Most are dark screens; the printed card is white paper. */
export const backing = (shot: Shot) => (fit(shot) === 'object-contain' ? (shot.src.endsWith('/reference-card.webp') ? 'bg-[#fff]' : 'bg-[#01030a]') : 'bg-black')

/** A screenshot in two sizes. Width and height are always set, so nothing jumps. */
export function Picture({ shot, sizes, className = '', eager = false, decorative = false }: { shot: Shot; sizes: string; className?: string; eager?: boolean; decorative?: boolean }) {
  const portrait = shot.height > shot.width
  const small = asset(shot.src.replace(/\.webp$/, '-900.webp'))
  return (
    <img
      src={asset(shot.src)}
      srcSet={`${small} ${portrait ? 640 : 900}w, ${asset(shot.src)} ${shot.width}w`}
      sizes={sizes}
      width={shot.width}
      height={shot.height}
      alt={decorative ? '' : shot.alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      className={className}
    />
  )
}
