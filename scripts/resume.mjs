// Prints docs/resume.html to the PDF that the site offers. Run it after editing the resume.
// Needs Playwright with Chromium available on the machine, like verify.mjs.
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const { chromium } = createRequire(import.meta.url)('playwright')
const at = (path) => fileURLToPath(new URL(path, import.meta.url))
const browser = await chromium.launch()
const page = await browser.newPage()
await page.goto(new URL('../docs/resume.html', import.meta.url).href)
await page.pdf({ path: at('../public/files/Gurkirat-Singh-Ater-Resume.pdf'), preferCSSPageSize: true, tagged: true })
await browser.close()
