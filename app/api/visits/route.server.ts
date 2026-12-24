import { createHmac } from 'node:crypto'
import { redis, token } from '@/lib/redis'

/**
 * How many different people have opened the site.
 *
 * Runs only on Vercel, and needs a Redis store connected to the project (see README).
 * Nobody is identified: an address and browser are turned into a keyed hash, and Redis
 * keeps a HyperLogLog, which can count hashes but can't list them.
 */
export const dynamic = 'force-dynamic'

const KEY = 'visitors'
const bots = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python|axios|node/i

const reply = (count: number | null, counted = false) => Response.json({ count, counted }, { headers: { 'cache-control': 'no-store' } })

/** The number alone, for someone already counted. */
export async function GET() {
  return reply(await redis([['PFCOUNT', KEY]]))
}

/** Count this visitor if they are new, then give the number. */
export async function POST(request: Request) {
  const h = request.headers
  const agent = h.get('user-agent') || ''
  const address = h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0]?.trim()
  // Previews, other sites and robots can read the number but not add to it.
  const counts = process.env.VERCEL_ENV === 'production' && h.get('sec-fetch-site') === 'same-origin' && agent && !bots.test(agent) && address
  if (!counts || !token) return GET()
  const who = createHmac('sha256', token).update([address, agent, h.get('accept-language')].join('\n')).digest('hex')
  const count = await redis([['PFADD', KEY, who], ['PFCOUNT', KEY]])
  return reply(count, count !== null)
}
