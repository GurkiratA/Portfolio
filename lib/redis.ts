/** The Redis store connected to the project on Vercel. Only for the functions in app/api: the token must never reach a page. */
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
export const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN

/** Run commands in order and give the last one's number, or null without a store or when it fails. */
export async function redis(commands: string[][]) {
  if (!url || !token) return null
  try {
    const res = await fetch(`${url}/pipeline`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify(commands),
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const last = ((await res.json()) as { result?: unknown; error?: string }[]).at(-1)
    if (typeof last?.result !== 'number') throw new Error(last?.error || 'no number')
    return last.result
  } catch (e) {
    console.error('Redis failed:', e instanceof Error ? e.message : e)
    return null
  }
}
