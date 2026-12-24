import { createHmac } from 'node:crypto'
import { redis } from '@/lib/redis'
import { site } from '@/lib/site'

/**
 * Sends the contact form to the address in lib/site.ts, through Resend (see README).
 * Nothing is stored. Without a key it answers 503, and the form opens the visitor's own email app instead.
 */
export const dynamic = 'force-dynamic'

const key = process.env.RESEND_API_KEY?.trim()
const reply = (status: number, why?: string) => Response.json({ sent: status === 200, why }, { status, headers: { 'cache-control': 'no-store' } })
const line = (x: unknown, most: number) => (typeof x === 'string' ? x.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, most) : '')

export async function POST(request: Request) {
  const h = request.headers
  if (h.get('sec-fetch-site') !== 'same-origin') return reply(403)
  if (Number(h.get('content-length')) > 40_000) return reply(413)
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  const name = line(body?.name, 100)
  const email = line(body?.email, 200)
  const message = typeof body?.message === 'string' ? body.message.trim().slice(0, 5000) : ''
  if (!name || !message || !/^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]+$/.test(email)) return reply(400)
  // People never see this field. Programs that fill in every form do, and are told what they want to hear.
  if (body?.website) return reply(200)
  if (!key) return reply(503)

  // Five an hour from one place, and sixty a day in all, so nobody can flood the inbox.
  const from = createHmac('sha256', key).update(h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0]?.trim() || '').digest('hex').slice(0, 32)
  const tally = (k: string, seconds: number) => redis([['SET', k, '0', 'EX', String(seconds), 'NX'], ['INCR', k]])
  if (((await tally(`message:${from}`, 3600)) ?? 0) > 5 || ((await tally('message:all', 86400)) ?? 0) > 60) return reply(429)

  try {
    const res = await fetch(process.env.RESEND_API_BASE_URL || 'https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: 'Portfolio <onboarding@resend.dev>',
        // Lower case, in case Resend compares it letter by letter with the address of the account.
        to: [site.email.toLowerCase()],
        reply_to: email,
        subject: `Portfolio message from ${name}`,
        text: `${message}\n\n${name}\n${email}`,
      }),
      signal: AbortSignal.timeout(8000),
    })
    if (res.ok) return reply(200)
    // The whole reason goes to the log. The page gets only its short name, such as "403 validation_error".
    const said = await res.text()
    console.error('Message not sent:', res.status, said.slice(0, 300))
    return reply(502, `${res.status} ${said.match(/"name":\s*"([a-z_]+)"/)?.[1] ?? ''}`.trim())
  } catch (e) {
    console.error('Message not sent:', e instanceof Error ? e.message : e)
    return reply(502)
  }
}
