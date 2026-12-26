// Browser checks against the built site. Run `npm run build` first.
// Needs Playwright with Chromium available on the machine; it is not a dependency of the site.
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const { chromium } = createRequire(import.meta.url)('playwright')
const port = 4179
const base = `http://localhost:${port}`
const server = spawn(process.execPath, [fileURLToPath(new URL('./serve.mjs', import.meta.url)), String(port)], { stdio: 'ignore' })
await new Promise((r) => setTimeout(r, 500))

const gl = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
const paths = ['/', ...['vela', 'mediq', 'holohand', 'jarvis', 'vital', 'genomic-parser', 'checkers'].map((s) => `/work/${s}/`), '/privacy/']
const results = []
const check = (name, ok, detail = '') => results.push({ name, ok: Boolean(ok), detail })

async function open(browser, options, path, noise) {
  const context = await browser.newContext(options)
  const page = await context.newPage()
  page.setDefaultTimeout(20000)
  page.on('console', (m) => m.type() === 'error' && noise.push(`${path}: ${m.text()}`))
  page.on('pageerror', (e) => noise.push(`${path}: ${e.message}`))
  page.on('response', (r) => r.status() >= 400 && noise.push(`${path}: HTTP ${r.status()} ${r.url()}`))
  await page.goto(path === 'about:blank' ? path : base + path)
  return page
}

/** Every page at every size: nothing wider than the screen, no broken pictures, no errors. */
async function layouts(browser) {
  const sizes = [[320, 640], [375, 667], [390, 844], [768, 1024], [1024, 768], [1366, 768], [1440, 900], [1920, 1080]]
  await Promise.all(sizes.map(async ([width, height]) => {
    const noise = []
    const bad = []
    for (const path of paths) {
      const page = await open(browser, { viewport: { width, height }, isMobile: width < 800, hasTouch: width < 800, reducedMotion: 'reduce' }, path, noise)
      const found = await page.evaluate(async (w) => {
        document.querySelectorAll('img').forEach((i) => (i.loading = 'eager'))
        await Promise.all([...document.images].map((i) => i.decode().catch(() => {})))
        return {
          wide: document.documentElement.scrollWidth > w,
          broken: [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src),
          stretched: [...document.images].filter((i) => {
            const r = i.getBoundingClientRect()
            return r.width && getComputedStyle(i).objectFit === 'fill' && Math.abs(r.width / r.height - i.naturalWidth / i.naturalHeight) > 0.02
          }).map((i) => i.src),
          alt: [...document.images].filter((i) => !i.hasAttribute('alt')).length,
          h1: document.querySelectorAll('h1').length,
        }
      }, width)
      if (found.wide || found.broken.length || found.stretched.length || found.alt || found.h1 !== 1) bad.push(`${path} ${JSON.stringify(found)}`)
      await page.context().close()
    }
    check(`All pages at ${width}x${height}`, !bad.length, bad.join('; '))
    check(`No errors at ${width}x${height}`, !noise.length, noise.join('; '))
  }))
}

/** Every link and anchor inside the site goes somewhere. */
async function links(browser) {
  const noise = []
  const page = await open(browser, { reducedMotion: 'reduce' }, '/', noise)
  const outside = new Set()
  const dead = []
  for (const path of paths) {
    await page.goto(path === 'about:blank' ? path : base + path)
    for (const href of await page.$$eval('a[href]', (a) => a.map((x) => x.href))) {
      if (!href.startsWith(base)) { outside.add(href); continue }
      const url = new URL(href)
      const res = await page.request.get(url.origin + url.pathname)
      if (!res.ok()) dead.push(href)
      else if (url.hash && !(await res.text()).includes(`id="${url.hash.slice(1)}"`)) dead.push(href)
    }
  }
  check('Internal links and anchors', !dead.length, [...new Set(dead)].join(', '))
  check('Email link', [...outside].includes('mailto:Gurkiratater19@gmail.com'))
  const untitled = []
  for (const path of paths) {
    await page.goto(path === 'about:blank' ? path : base + path)
    if (!(await page.title()).includes('Gurkirat Singh Ater') || !(await page.getAttribute('meta[name=description]', 'content'))) untitled.push(path)
  }
  check('Name in every title, description on every page', !untitled.length, untitled.join(', '))
  const missing = await page.goto(`${base}/nothing-here/`)
  check('404 page', missing.status() === 404 && (await page.textContent('h1')).includes('isn’t here'))
  console.log('Outside links:\n  ' + [...outside].join('\n  '))
}

/** The things people press. */
async function controls(browser) {
  const noise = []
  const tabs = await open(browser, { viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' }, '/', noise)
  const [stops, lost] = [new Set(), []]
  for (let i = 0; i < 160; i++) {
    await tabs.keyboard.press('Tab')
    const at = await tabs.evaluate(async () => {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      const e = document.activeElement
      if (!e || e === document.body) return null
      const [s, b] = [getComputedStyle(e), e.getBoundingClientRect()]
      const name = (e.getAttribute('aria-label') || e.labels?.[0]?.textContent || e.textContent).trim()
      e.stop ??= Math.random()
      return { id: e.stop, name, ok: !!name && s.outlineStyle !== 'none' && b.width > 0 && b.bottom > 0 && b.top < innerHeight }
    })
    if (!at || stops.has(at.id)) break
    stops.add(at.id)
    if (!at.ok) lost.push(at.name || 'no name')
  }
  check('Tab reaches everything, on screen and with a ring', stops.size > 45 && !lost.length, `${stops.size} stops; ${lost.join(', ')}`)
  await tabs.context().close()

  const page = await open(browser, { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] }, '/', noise)
  await page.keyboard.press('Tab')
  check('Skip link comes first', (await page.evaluate(() => document.activeElement.textContent)) === 'Skip to content')
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'Download Resume' }).first().click()])
  let [bytes, head] = [0, '']
  for await (const c of await file.createReadStream()) { head ||= c.subarray(0, 5).toString(); bytes += c.length }
  check('The resume downloads as a PDF', head === '%PDF-' && bytes > 20000 && file.suggestedFilename() === 'Gurkirat-Singh-Ater-Resume.pdf', `${file.suggestedFilename()} ${bytes} bytes`)
  const certs = page.locator('#recognition .cert')
  const links = page.locator('#recognition a.cert-name')
  const few = await certs.filter({ visible: true }).count()
  await page.getByText('Show 14 more').click()
  check('Four certificates show, and the rest open on a press', few === 4 && (await certs.filter({ visible: true }).count()) === 18 && (await links.filter({ visible: true }).count()) === 15, `${few}`)
  await links.last().scrollIntoViewIfNeeded()
  const blank = await page.evaluate(async () => {
    const all = [...document.querySelectorAll('.cert img')]
    all.forEach((x) => (x.loading = 'eager'))
    await Promise.all(all.map((x) => x.decode().catch(() => {})))
    return all.length === 16 ? all.filter((x) => !x.naturalWidth).length : -1
  })
  check('Every certificate shows its picture', blank === 0, `${blank}`)
  // The first board waits under the header while the second slides over it. Reaching its link by keyboard brings it back.
  const [one, two] = [page.locator('#recognition .boards-slot').nth(0), page.locator('#recognition .boards-slot').nth(1)]
  const top = async (x) => Math.round((await x.boundingBox()).y)
  const scrollBoard = (by) => page.evaluate((y) => { const s = document.querySelector('#recognition .boards'); scrollTo({ top: s.getBoundingClientRect().top + scrollY + y, behavior: 'instant' }) }, by)
  await scrollBoard(200)
  const held = await top(one)
  await scrollBoard(600)
  await page.waitForTimeout(100)
  const stacked = (await top(one)) === held && (await top(two)) > held && (await top(two)) < held + 300
  await one.getByRole('link', { name: 'Read about Vela' }).focus()
  await page.waitForTimeout(100)
  const clear = await page.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return document.activeElement.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) })
  check('The boards stack, and a covered one comes back for the keyboard', stacked && clear, `${held}, ${await top(two)}, ${clear}`)

  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  const now = () => page.evaluate(() => { const d = new Date(); return `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}${d.getHours() < 12 ? 'am' : 'pm'} ${d.getDate()} ${d.toLocaleDateString('en-CA', { month: 'long' })}, ${d.getFullYear()}` })
  // Read before and after, in case the minute turns in between.
  await page.waitForFunction(() => document.querySelector('header > div .local-time').innerText.trim())
  const early = await now()
  const clock = (await page.locator('header > div .local-time').innerText()).replace(/\s+/g, ' ').trim()
  check('The header tells the visitor their own time and date', [early, await now()].some((x) => clock === `Local time ${x}`), `${clock}; ${early}`)

  const px = (sel) => page.$eval(sel, (e) => parseFloat(getComputedStyle(e).fontSize))
  const hand = await page.evaluate(async () => {
    const el = document.querySelector('.signature')
    await document.fonts.ready
    const words = document.createRange()
    words.selectNodeContents(el)
    return [document.fonts.check(`60px ${getComputedStyle(el).fontFamily.split(',')[0]}`), words.getClientRects().length, el.textContent].join()
  })
  check('The name is written by hand, on one line', hand === 'true,1,Gurkirat Singh Ater', hand)
  check('The name is the largest thing on the first screen', (await px('#hero-name')) > 2 * (await px('.hero-text > p')))
  // Colour in the photo's overlay: 0 is black and white, 255 is fully its own colours.
  const paint = () => page.$eval('.me canvas', (c) => c.getContext('2d').getImageData(390, 380, 1, 1).data[3])
  // A busy machine draws the fade late, so give it up to three seconds to get there.
  const settled = async (done) => {
    let now = await paint()
    for (let i = 0; i < 30 && !done(now); i++) {
      await page.waitForTimeout(100)
      now = await paint()
    }
    return now
  }
  const me = await page.locator('.me').boundingBox()
  const plain = await paint()
  await page.mouse.move(me.x + me.width / 2, me.y + me.height * 0.3)
  const full = await settled((x) => x > 240)
  await page.mouse.move(20, 300)
  const after = await settled((x) => x === 0)
  check('Photo shows its colours under the pointer, then fades back', plain === 0 && full > 240 && after === 0, `${plain}, ${full}, ${after}`)
  await page.getByRole('button', { name: 'My ability card' }).click()
  const card = page.locator('.tcg')
  check('Portrait opens the card, with focus on it', await card.evaluate((e) => e === document.activeElement))
  // The walkout only runs where there is 3D. The scene job covers it.
  await page.waitForSelector('.card-stage[data-phase=card]')
  const middle = await card.evaluate((e) => {
    const r = e.getBoundingClientRect()
    return [r.x + r.width / 2 - innerWidth / 2, r.y + r.height / 2 - innerHeight / 2]
  })
  check('Card is in the middle of the window', middle.every((d) => Math.abs(d) < 1), middle.join())
  const told = await page.locator('#card-text').textContent()
  const stats = [...told.split('out of 99.')[1].matchAll(/[a-z] (\d\d)(?=[,.])/gi)].map((m) => +m[1])
  check('Overall is 90 and every stat is 85 to 95', told.includes('rated 90 out of 99') && stats.length === 6 && stats.every((n) => n >= 85 && n <= 95), stats.join())
  await page.keyboard.press('Enter')
  await page.waitForTimeout(200)
  const side = () => card.evaluate((e) => Math.round(parseFloat(e.style.getPropertyValue('--turn'))) % 360)
  check('Card flips from the keyboard', (await side()) === 180)
  const at = await card.boundingBox()
  await page.mouse.move(at.x + 60, at.y + 200)
  await page.mouse.down()
  await page.mouse.move(at.x + 360, at.y + 200, { steps: 6 })
  await page.mouse.up()
  await page.waitForTimeout(300)
  check('Card settles face-on after a drag', (await side()) === 0, `at ${await side()} degrees`)
  await page.keyboard.press('Escape')
  check('Escape closes the card and returns focus', !(await page.locator('dialog[open]').count()) && (await page.evaluate(() => document.activeElement.className)).includes('me'))
  const pages = page.locator('#experience .leaf')
  check('Experience has a page for each kind', (await pages.evaluateAll((all) => all.map((p) => p.querySelectorAll('li').length).join())) === '3,2,3,2')
  // Down the stack, then back up to a page that is covered.
  for (const [name, i] of [['Sport', 3], ['Hackathons', 1]]) {
    await page.locator('#experience nav').getByRole('link', { name }).click()
    await page.waitForTimeout(900)
    const seen = await pages.nth(i).evaluate((p) => [...p.querySelectorAll('.leaf-tab, li:first-of-type h4')].every((el) => { const b = el.getBoundingClientRect(); return p.contains(document.elementFromPoint(b.left + 20, b.top + b.height / 2)) }))
    check(`The ${name} link brings up its page`, seen && (await page.locator('#experience nav [aria-current]').textContent()) === name)
  }
  const listed = await page.locator('.sheet section').allTextContents()
  check('Skills are listed in four groups', listed.length === 4 && ['TypeScript', 'MediaPipe', 'React', 'Linux'].every((x, i) => listed[i].includes(x)), listed.join(' | '))
  const unproven = await page.$$eval('.sheet li', (els) => els.filter((el) => !el.querySelector('.mini') && !el.querySelector('small')).map((el) => el.textContent))
  check('Every skill names a project or a course', !unproven.length && listed.join().includes('used in Vela, M.E.D.I.Q.'), unproven.join(', '))
  await page.getByRole('link', { name: 'HoloHand', exact: true }).hover()
  const faded = await page.$$eval('.sheet li', (els) => els.map((el) => [el.textContent.includes('HoloHand'), el.hasAttribute('data-out')]))
  check('Pointing at a project picks out its skills', faded.some(([uses]) => uses) && faded.every(([uses, out]) => uses !== out))
  // The static build has no server to send from, so the form hands over to the visitor's email app.
  const form = page.locator('form.message')
  await form.getByRole('button', { name: 'Send Message' }).click()
  const stopped = (await form.locator('[role=status]').textContent()) === ''
  await form.getByLabel('Your name').fill('Test Person')
  await form.getByLabel('Your email').fill('test@example.com')
  await form.getByLabel('Message', { exact: true }).fill('Hello')
  await form.getByRole('button', { name: 'Send Message' }).click()
  await page.waitForTimeout(500)
  check('The message form needs every field, then opens the email app', stopped && (await form.locator('[role=status]').textContent()).includes('your email app') && (await form.getByLabel('Message', { exact: true }).inputValue()) === 'Hello')
  await page.getByRole('button', { name: /^Copy/ }).click()
  check('Copy email', (await page.evaluate(() => navigator.clipboard.readText())) === 'Gurkiratater19@gmail.com')
  for (const [name, id] of [['Work', 'work'], ['Experience', 'experience'], ['Awards', 'recognition'], ['About', 'about'], ['Skills', 'skills'], ['Contact', 'contact']]) {
    await page.getByRole('navigation', { name: 'Main' }).first().getByRole('link', { name, exact: true }).click()
    await page.waitForTimeout(250)
    const top = await page.evaluate((x) => document.getElementById(x).getBoundingClientRect().top, id)
    check(`Navigation: ${name}`, top > -5 && top < 120, `top ${Math.round(top)}`)
  }
  await page.locator('.to-top').click()
  await page.waitForTimeout(400)
  check('Back to top', (await page.evaluate(() => scrollY)) === 0)
  const up = page.locator('.up')
  const stuck = []
  for (const path of ['/', '/work/vela/', '/privacy/']) {
    await page.goto(base + path)
    await page.waitForTimeout(300)
    if (await up.isVisible()) stuck.push(`${path} shows at the top`)
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
    await up.waitFor({ state: 'visible', timeout: 3000 }).catch(() => stuck.push(`${path} never shows`))
    const full = await page.evaluate(() => Math.abs(parseFloat(document.querySelector('.up-ring').style.strokeDashoffset)) < 0.02)
    await up.click()
    await page.waitForFunction(() => scrollY === 0, null, { timeout: 5000 }).catch(() => stuck.push(`${path} did not go up`))
    if (!full) stuck.push(`${path} ring not full at the end`)
  }
  check('The corner button goes up from anywhere, and its ring fills', !stuck.length, stuck.join('; '))
  await page.goto(base)

  // Under the mouse a shirt turns out of the way, and it is dark behind. A press goes in, and comes out on the project's page.
  const slugs = ['vela', 'mediq', 'holohand', 'jarvis', 'vital', 'genomic-parser', 'checkers']
  const locker = (slug) => page.locator(`.locker[href="/work/${slug}/"]`)
  const state = (slug) => locker(slug).evaluate((el) => {
    const [inside, shirt, box] = ['.locker-in', '.locker-kit svg', '.locker-box'].map((q) => el.querySelector(q))
    const [a, b] = [shirt.getBoundingClientRect(), box.getBoundingClientRect()]
    return { dark: getComputedStyle(inside).backgroundColor === 'rgb(0, 0, 0)', wide: a.width / b.width, held: a.left >= b.left - 1, empty: !inside.childElementCount }
  })
  const wrong = []
  await page.evaluate(() => document.getElementById('work').scrollIntoView({ behavior: 'instant' }))
  for (const slug of slugs) {
    const shut = await state(slug)
    await locker(slug).hover()
    await page.waitForTimeout(650)
    const now = await state(slug)
    if (shut.dark || shut.wide < 0.8 || !now.dark || now.wide > 0.45 || !now.held || !now.empty) wrong.push(`${slug} ${JSON.stringify([shut, now])}`)
  }
  check('Each shirt turns under the mouse, and it is dark behind', !wrong.length, wrong.join('; '))
  const sizes = await page.$$eval('.locker-box', (els) => els.map((el) => Math.round(el.getBoundingClientRect().width)))
  check('All seven lockers are the same size', sizes.length === 7 && Math.max(...sizes) - Math.min(...sizes) <= 1, sizes.join(' '))
  const astray = []
  for (const slug of slugs) {
    await page.goto(base)
    await locker(slug).click()
    await page.waitForURL(`**/work/${slug}/`)
    await page.waitForFunction(() => !('going' in document.documentElement.dataset), null, { timeout: 8000 })
    const top = await page.evaluate(() => [scrollY, !!document.querySelector('h1')])
    if (top[0] !== 0 || !top[1]) astray.push(`${slug} ${top}`)
  }
  check('A press on a shirt goes into its project, at the top of the page', !astray.length, astray.join('; '))
  await page.goBack()
  await page.waitForFunction(() => location.pathname === '/' && document.querySelectorAll('.locker').length === 7)
  await locker('jarvis').focus()
  await page.keyboard.press('Enter')
  check('Enter on a shirt goes in too', await page.waitForURL('**/work/jarvis/').then(() => true, () => false))
  await page.goto('about:blank')
  await page.goto(`${base}/#mediq`)
  await page.waitForTimeout(900)
  check('A link to a project opens its locker', (await state('mediq')).dark && !(await state('vela')).dark)
  const thin = []
  for (const path of paths.slice(1, -1)) {
    const text = await (await page.request.get(base + path)).text()
    for (const h of ['What it is', 'What I did', 'The problem', 'What it does', 'How it works', 'Built with', 'How it turned out']) if (!text.includes(h)) thin.push(`${path} ${h}`)
  }
  check('Each project page has the whole story', !thin.length, thin.join(', '))
  await page.goto(base)
  await locker('mediq').click()
  await page.waitForURL('**/work/mediq/')
  await page.waitForTimeout(400)
  check('Opens a case study at the top', (await page.textContent('h1')) === 'M.E.D.I.Q.' && (await page.evaluate(() => scrollY)) === 0)

  await page.getByRole('button', { name: /^Enlarge/ }).nth(1).click()
  const count = page.locator('dialog[open] p[aria-live]')
  const first = await count.textContent()
  await page.keyboard.press('ArrowRight')
  const second = await count.textContent()
  await page.keyboard.press('Escape')
  const back = await page.evaluate(() => document.activeElement.getAttribute('aria-label') || '')
  check('Gallery opens, arrows move, Escape closes and returns focus', first !== second && !(await page.locator('dialog[open]').count()) && back.startsWith('Enlarge'), `${first} to ${second}, focus on "${back}"`)
  // The page opens in the light. The ball on the rope: press it, and the dark theme is on, and remembered.
  await page.goto(base)
  const cord = page.getByRole('switch', { name: /^Day match/ })
  const paper = () => page.evaluate(() => getComputedStyle(document.querySelector('footer')).backgroundColor)
  const daylight = await paper()
  check('Every visitor starts with a day match', (await page.evaluate(() => document.documentElement.dataset.match)) === 'day' && (await cord.getAttribute('aria-checked')) === 'true')
  await cord.focus()
  await page.keyboard.press('Enter')
  // The new colours take a frame or two to paint.
  const turned = (from) => page.waitForFunction((c) => getComputedStyle(document.querySelector('footer')).backgroundColor !== c, from, { timeout: 3000 }).catch(() => {})
  await turned(daylight)
  const night = await paper()
  await page.reload()
  // The switch itself says so once the page's scripts have started.
  await page.waitForSelector('.cord-ball[aria-checked=false]', { timeout: 10000 }).catch(() => {})
  check('The ball on the rope starts a night match, and it is remembered', night !== daylight && (await paper()) === night && (await cord.getAttribute('aria-checked')) === 'false', `${night} ${daylight} ${await paper()}`)
  await cord.click()
  await turned(night)
  check('Pressing it again brings the day back', (await paper()) === daylight && (await cord.getAttribute('aria-checked')) === 'true')
  // Halfway down the page: what is being read stays where it is, and quick presses are not lost.
  // For a visitor who has not asked for less motion.
  const moving = await open(browser, { viewport: { width: 1366, height: 768 } }, '/privacy/', noise)
  await moving.evaluate(() => sessionStorage.setItem('intro', 'seen'))
  await moving.goto(base)
  await moving.waitForTimeout(2500)
  const rested = () => moving.waitForFunction(() => !('turning' in document.documentElement.dataset), null, { timeout: 5000 }).then(() => true, () => false)
  await rested()
  const spot = () => moving.$eval('#message-title', (e) => e.getBoundingClientRect().top)
  await moving.$eval('#message-title', (e) => window.scrollTo({ top: e.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.4, behavior: 'instant' }))
  await moving.waitForTimeout(400)
  const before = await spot()
  await moving.evaluate(() => document.querySelector('.cord-ball').click())
  const swept = await moving.waitForSelector('html[data-turning=sweep]', { state: 'attached', timeout: 3000 }).then(() => true, () => false)
  const over = await rested()
  check('The new light sweeps over the page, and the page stays in place', swept && over && Math.abs((await spot()) - before) < 2 && !(await moving.evaluate(() => document.documentElement.dataset.match)), `${swept}, ${over}, ${before} to ${await spot()}`)
  for (let i = 0; i < 3; i++) {
    await moving.evaluate(() => document.querySelector('.cord-ball').click())
    await moving.waitForTimeout(600)
  }
  await moving.waitForTimeout(300)
  await rested()
  check('Three quick pulls end on the other match', (await moving.evaluate(() => document.documentElement.dataset.match)) === 'day' && (await moving.locator('.cord-ball').getAttribute('aria-checked')) === 'true')
  // From above the screen, past where it will hang, and back up to rest.
  await moving.addInitScript(() => {
    window.fall = []
    const look = () => {
      const e = document.querySelector('.cord-ball')
      if (e) window.fall.push(e.getBoundingClientRect().y)
      requestAnimationFrame(look)
    }
    requestAnimationFrame(look)
  })
  await moving.goto(`${base}/privacy/`)
  await moving.waitForTimeout(3500)
  const fall = await moving.evaluate(() => window.fall)
  const rest = fall.at(-1)
  check('The ball drops in when a page opens, and bounces to rest', fall[0] < -40 && rest > 60 && Math.max(...fall) > rest + 8 && Math.max(...fall) < rest + 90, `${fall[0]}, ${Math.max(...fall)}, ${rest}`)
  check('No errors while using controls', !noise.length, noise.join('; '))
}

async function cursor(browser) {
  const noise = []
  const page = await open(browser, { viewport: { width: 1280, height: 800 } }, '/work/mediq/', noise)
  const ball = () => page.$eval('.cursor div', (e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.width].map(Math.round) })
  const ink = () => page.$eval('.cursor canvas', (c) => c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some((v) => v > 0))
  await page.mouse.move(300, 300)
  // Watched from inside the page as the mouse moves, because the streak lasts only a third of a second.
  const seen = page.waitForFunction(() => document.querySelector('.cursor canvas').getContext('2d').getImageData(300, 290, 400, 140).data.some((v) => v > 0), null, { timeout: 5000 }).then(() => true, () => false)
  await page.mouse.move(700, 420, { steps: 8 })
  const streak = await seen
  const at = await ball()
  const arrow = (sel) => page.$eval(sel, (e) => getComputedStyle(e).cursor)
  const calmed = await page.waitForTimeout(700).then(ink)
  check('The football is the pointer, with a streak that fades', streak && !calmed && Math.hypot(at[0] - 700, at[1] - 420) < 2 && (await arrow('main')) === 'none' && (await arrow('a')) === 'none', `${streak}, ${calmed}, ${at}`)
  const home = await page.getByRole('link', { name: 'Work', exact: true }).first().boundingBox()
  await page.mouse.click(home.x + home.width / 2, home.y + home.height / 2)
  check('It does not get in the way of a click', await page.waitForURL('**/#work', { timeout: 6000 }).then(() => true, () => false), page.url())
  // Let the page finish gliding to the section first.
  await page.waitForTimeout(2500)
  await page.locator('#contact textarea').hover()
  await page.waitForFunction(() => document.querySelector('.cursor div').getBoundingClientRect().width < 0.5, null, { timeout: 3000 }).catch(() => {})
  check('Typing fields keep the text cursor', (await arrow('#contact textarea')) === 'text' && (await ball())[2] === 0, `${await arrow('#contact textarea')}, ${await ball()}`)
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
  await page.getByRole('button', { name: 'My ability card' }).click()
  await page.waitForSelector('dialog[open]')
  await page.mouse.move(640, 300, { steps: 4 })
  await page.waitForTimeout(500)
  const clip = { x: 625, y: 285, width: 30, height: 30 }
  const drawn = await page.screenshot({ clip })
  await page.addStyleTag({ content: '.cursor { visibility: hidden }' })
  const above = !drawn.equals(await page.screenshot({ clip }))
  check('The football stays above the ability card', above && (await ball())[2] > 15, `${above}, ${await ball()}`)
  // Playwright hides scrollbars. With one showing, the ring must still sit round the ball.
  const barred = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] })
  const wide = await open(barred, { viewport: { width: 1280, height: 800 } }, '/', noise)
  await wide.waitForFunction(() => !('intro' in document.documentElement.dataset))
  await wide.mouse.move(900, 300)
  const link = await wide.getByRole('link', { name: 'Contact', exact: true }).first().boundingBox()
  await wide.mouse.move(link.x + link.width / 2, link.y + link.height / 2, { steps: 4 })
  await wide.waitForTimeout(1200)
  const drift = await wide.evaluate(() => {
    const c = document.querySelector('.cursor canvas')
    const { data } = c.getContext('2d').getImageData(0, 0, c.width, c.height)
    let [low, high] = [Infinity, -1]
    for (let i = 3; i < data.length; i += 4) if (data[i] > 60) { const x = ((i - 3) / 4) % c.width; low = Math.min(low, x); high = Math.max(high, x) }
    const [box, b] = [c.getBoundingClientRect(), document.querySelector('.cursor div').getBoundingClientRect()]
    return { bar: innerWidth - document.documentElement.clientWidth, off: Math.abs(((low + high + 1) / 2) * (box.width / c.width) - (b.x + b.width / 2)) }
  })
  check('The ring sits round the football beside a scrollbar', drift.bar > 5 && drift.off < 1.5, JSON.stringify(drift))
  await barred.close()
  // Some visitors block site data, and then even asking for the storage throws.
  const shut = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  await shut.addInitScript(() => {
    for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { get() { throw new DOMException('Access is denied', 'SecurityError') } })
  })
  const locked = await shut.newPage()
  const upset = []
  locked.on('pageerror', (e) => upset.push(e.message))
  await locked.goto(base + '/')
  await locked.waitForFunction(() => !('intro' in document.documentElement.dataset))
  await locked.getByRole('switch', { name: /^Day match/ }).press('Enter')
  check('Works with site data blocked', !upset.length && (await locked.locator('#contact').count()) === 1 && (await locked.waitForFunction(() => !document.documentElement.dataset.match, null, { timeout: 4000 }).then(() => true, () => false)), upset.join('; '))
  await shut.close()

  const calm = await open(browser, { viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }, '/work/mediq/', noise)
  const touch = await open(browser, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, '/work/mediq/', noise)
  check('No football with reduced motion or on a phone', !(await calm.locator('.cursor').isVisible()) && !(await touch.locator('.cursor').isVisible()) && (await calm.mouse.move(400, 300).then(() => calm.$eval('main', (e) => getComputedStyle(e).cursor))) !== 'none')
  check('No errors with the football', !noise.length, noise.join('; '))
}

async function phone(browser) {
  const noise = []
  const page = await open(browser, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' }, '/', noise)
  await page.getByRole('button', { name: 'Menu' }).tap()
  check('Phone menu opens', await page.locator('dialog[open]').isVisible())
  await page.locator('dialog[open]').getByRole('link', { name: 'Skills' }).tap()
  await page.waitForTimeout(500)
  const top = await page.evaluate(() => document.getElementById('skills').getBoundingClientRect().top)
  check('Phone menu goes to a section and closes', !(await page.locator('dialog[open]').count()) && top > -5 && top < 120, `top ${Math.round(top)}`)
  const small = await page.$$eval('button, a.btn', (els) => els.filter((e) => e.offsetParent && e.getBoundingClientRect().height < 40).map((e) => e.textContent))
  check('Buttons are big enough to tap', small.length <= 1, small.join(', '))
}

/** The parts that move: the intro, the rope and the card in 3D. None of them stands between a visitor and the page. */
async function scene(browser, plain) {
  const noise = []
  const page = await open(browser, { viewport: { width: 1100, height: 640 } }, '/', noise)
  check('The intro opens onto the page by itself', await page.waitForFunction(() => document.documentElement.dataset.intro !== 'on', null, { timeout: 6000, polling: 30 })
    .then(() => page.waitForFunction(() => !document.documentElement.dataset.intro && !document.querySelector('.intro') && getComputedStyle(document.querySelector('main')).opacity === '1', null, { timeout: 12000 })).then(() => true, () => false))
  await page.waitForTimeout(1500)
  const rope = page.getByRole('switch', { name: /^Day match/ })
  /** Where it hangs, once it hangs still. */
  const hanging = async () => {
    let end = await rope.boundingBox()
    for (let i = 0; i < 20; i++) {
      await page.waitForTimeout(300)
      const now = await rope.boundingBox()
      const still = Math.hypot(now.x - end.x, now.y - end.y) < 1
      end = now
      if (still) break
    }
    return end
  }
  const drag = async (by) => {
    const end = await hanging()
    await page.mouse.move(end.x + 22, end.y + 30)
    await page.mouse.down()
    await page.mouse.move(end.x + 22, end.y + 30 + by, { steps: 5 })
    await page.waitForTimeout(500)
    await page.mouse.up()
    await page.waitForTimeout(700)
    // A pull during the sweep waits its turn, so let each one finish.
    await page.waitForFunction(() => !('turning' in document.documentElement.dataset), null, { timeout: 8000 })
    return rope.getAttribute('aria-checked')
  }
  check('A small tug on the rope does nothing', (await drag(12)) === 'true')
  check('Pulling the rope down starts a night match', (await drag(55)) === 'false')
  check('Pulling it again brings the day back', (await drag(55)) === 'true')
  // The ball comes to a mouse that is near it, but not to one on its way to a button.
  const under = (x, y) => page.evaluate(([a, b]) => document.elementFromPoint(a, b).closest('button, a, .pad')?.className || '', [x, y])
  await page.mouse.move(200, 560)
  const knot = await hanging()
  const [mx, my] = [Math.round(knot.x + 10), Math.round(knot.y + 95)]
  await page.mouse.move(mx, my, { steps: 5 })
  const reached = (x, y, want) => page.waitForFunction(([a, b, c]) => document.elementFromPoint(a, b).closest('button, a, .pad')?.className.includes(c), [x, y, want], { timeout: 15000 }).then(() => true, () => false)
  const came = await reached(mx, my, 'cord-ball')
  const link = await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Contact' }).boundingBox()
  await page.mouse.move(link.x + 20, link.y + 14, { steps: 5 })
  await page.waitForTimeout(3000)
  check('The ball comes to the mouse, and keeps clear of buttons', came && (await under(link.x + 20, link.y + 14)).includes('aria-[current]'), `${came}; ${await under(link.x + 20, link.y + 14)}`)
  // On every frame from the click to the walkout: is the finished card, as a picture or in 3D, already on show?
  const early = () => page.evaluate(() => new Promise((done) => {
    const [seen, from] = [[], performance.now()]
    let drawn = 0
    const look = () => {
      const [box, picture, canvas] = ['.card-stage', '.tcg-in', '.card-stage canvas[data-engine]'].map((s) => document.querySelector(s))
      if (box.dataset.phase === 'walkout' || performance.now() - from > 20000) return done(seen)
      if (box.open && picture && getComputedStyle(picture).opacity !== '0') seen.push('picture')
      drawn = canvas && getComputedStyle(canvas).visibility !== 'hidden' ? drawn + 1 : 0
      if (drawn > 3) seen.push('3D')
      requestAnimationFrame(look)
    }
    requestAnimationFrame(look)
    ;[...document.querySelectorAll('button')].find((b) => b.innerText.includes('My ability card')).click()
  }))
  const first = await early()
  check('A walkout leads to the card', await page.waitForSelector('.card-stage[data-phase=walkout]', { timeout: 20000 }).then(() => true, () => false))
  check('The card is drawn in 3D', await page.waitForSelector('.tcg[data-live=true]', { timeout: 30000 }).then(() => true, () => false))
  check('Name, hint and Close show over the 3D', await page.evaluate(() => [...document.querySelectorAll('.card-caps, .card-pill')].filter((e) => {
    const r = e.getBoundingClientRect()
    const bar = e.closest('.card-bar')
    return r.width && getComputedStyle(bar).zIndex > 0 && /singh ater|to flip|close/i.test(e.innerText)
  }).length === 3))
  await page.keyboard.press('Escape')
  await page.waitForTimeout(700)
  const second = await early()
  check('The finished card stays hidden until its walkout, both times', !first.length && !second.length, `${[...new Set(first)]}; ${[...new Set(second)]}`)
  await page.waitForSelector('.card-stage[data-phase=walkout]', { timeout: 20000 })
  await page.keyboard.press('Enter')
  check('Enter skips the walkout, and does not flip the card', await page.waitForSelector('.tcg[data-live=true]', { timeout: 6000 }).then(() => page.waitForTimeout(2500)).then(() => page.$eval('.tcg', (e) => Math.abs(parseFloat(e.style.getPropertyValue('--turn'))) < 20), () => false), await page.$eval('.tcg', (e) => e.style.getPropertyValue('--turn')))
  await page.keyboard.press('Escape')
  check('No errors with 3D running', !noise.length, noise.join('; '))

  // A second look in the same visit goes straight to the page. A new visit can be cut short.
  await page.reload()
  check('The intro plays once a visit', (await page.locator('.intro').count()) === 0 || !(await page.locator('.intro').isVisible()))
  // Stop the 3D here first: drawn in software, it would slow the next page down.
  await page.goto('about:blank')
  const again = await open(plain, { viewport: { width: 1440, height: 900 } }, 'about:blank', noise)
  await again.goto(base, { waitUntil: 'commit' })
  const shown = await again.waitForSelector('.intro', { timeout: 5000 }).then(() => true, () => false)
  await again.keyboard.press('Space')
  check('Any key skips the intro', shown && (await again.waitForSelector('.intro', { state: 'detached', timeout: 1800 }).then(() => again.evaluate(() => scrollY === 0), () => false)))
  // More changes than the board has words, so it has to go round again. Then none with the mouse on it.
  const turns = again.evaluate(() => new Promise((done) => {
    const seen = []
    const look = setInterval(() => {
      const now = document.querySelector('.sign .on').getAttribute('d')
      if (now !== seen.at(-1)) seen.push(now)
      if (seen.length > 6) { clearInterval(look); done(new Set(seen).size) }
    }, 100)
    setTimeout(() => { clearInterval(look); done(`${seen.length} changes`) }, 22000)
  }))
  const deep = await open(plain, {}, '/work/vela/', noise)
  check('No intro on other pages', !(await deep.locator('.intro').count()) || !(await deep.locator('.intro').isVisible()))

  const words = await turns
  await again.locator('.sign').hover()
  const word = () => again.locator('.sign .on').getAttribute('d')
  const held = await word()
  await again.waitForTimeout(3200)
  check('The board keeps changing, and waits under the mouse', words === 4 && (await word()) === held, `${words}`)

  // The page must be at the top before the zoom starts, or the zoom slides along with the scrolling.
  await again.evaluate(() => {
    const start = document.startViewTransition
    document.startViewTransition = function (f) {
      const t = start.call(document, f)
      void t.ready.then(() => { window.began = scrollY })
      return t
    }
  })
  await again.locator('.locker').nth(2).click()
  await again.waitForURL('**/work/holohand/')
  await again.waitForFunction(() => !('going' in document.documentElement.dataset), null, { timeout: 8000 }).catch(() => {})
  const began = await again.evaluate(() => [window.began, scrollY, 'going' in document.documentElement.dataset].join())
  check('Going into a locker zooms without sliding', began === '0,0,false', began)

  const none = []
  const flat = await open(plain, { viewport: { width: 1440, height: 900 } }, '/', none)
  check('Without WebGL: the whole page is there', (await flat.getByRole('link', { name: 'See my work' }).isVisible()) && (await flat.locator('.locker svg').count()) === 7 && !none.length, none.join('; '))

  await flat.getByRole('button', { name: 'My ability card' }).click()
  await flat.waitForTimeout(400)
  check('Without WebGL: the card is a picture', (await flat.locator('.card-stage canvas').count()) === 0 && (await flat.$$eval('.tcg-in img', (els) => els.length === 2 && els.every((i) => i.naturalWidth > 0))))
  await flat.keyboard.press('Escape')

  const context = await plain.newContext({ javaScriptEnabled: false })
  const bare = await context.newPage()
  await bare.goto(base)
  check('Without JavaScript: content is readable', (await bare.locator('#recognition').isVisible()) && (await bare.locator('.locker').count()) === 7 && (await bare.locator('h1').isVisible()))
}

const [browser, soft, plain] = await Promise.all([chromium.launch(), chromium.launch({ args: gl }), chromium.launch({ args: ['--disable-gpu', '--disable-3d-apis'] })])
const jobs = { layouts: () => layouts(browser), links: () => links(browser), controls: () => controls(browser), cursor: () => cursor(browser), phone: () => phone(browser), scene: () => scene(soft, plain) }
const only = process.argv.slice(2)
const run = ([n, job]) => job().catch((e) => check(`${n} finished`, false, e.message.split('\n')[0]))
const chosen = Object.entries(jobs).filter(([n]) => !only.length || only.includes(n))
// The 3D job draws in software and would starve the others, so it goes last.
await Promise.all(chosen.filter(([n]) => n !== 'scene').map(run))
await Promise.all(chosen.filter(([n]) => n === 'scene').map(run))
await Promise.all([browser.close(), soft.close(), plain.close()])
server.kill()
for (const r of results) console.log(`${r.ok ? 'pass' : 'FAIL'}  ${r.name}${r.ok ? '' : `  ${r.detail}`}`)
const failed = results.filter((r) => !r.ok).length
console.log(`${results.length - failed} of ${results.length} passed`)
process.exit(failed ? 1 : 0)
