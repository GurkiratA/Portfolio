# Gurkirat Singh Ater, portfolio

A static Next.js site laid out like a soccer pitch. It opens in daylight, and pulling the ball on the rope turns it into a night match. Each project is a shirt in a locker: it turns under the mouse, and a press goes in to the project's page.

## Run it

Needs Node 20.9 or later.

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the static site into `out/` |
| `npm run preview` | Serves `out/` at http://localhost:4173 |
| `npm run verify` | Browser checks: every page at eight sizes, links, keyboard, clock, resume, gallery, menu, 3D card and fallbacks. Needs Playwright with Chromium on the machine |
| `npm run check` | Typecheck, build and verify |
| `npm run resume` | Prints `docs/resume.html` to the PDF visitors download |

## Change the content

| To change | Edit |
| --- | --- |
| Name, email, links | `lib/site.ts` |
| Projects and case studies | `lib/projects.ts` |
| Experience, skills, awards, certificates | `lib/profile.ts`. A certificate's picture goes in `public/images/certificates` as WebP, and its file name in `picture` |
| Resume | `docs/resume.html`, then `npm run resume`. Keep the phone number and address out of it |
| Privacy and credits | `app/privacy/page.tsx`. Update it whenever the site starts to keep, send or count something new, and `public/licenses.txt` when a library is added |
| Portrait | Replace `public/images/profile/gurkirat-singh-ater-cutout.webp`, a cut-out with a transparent background, 792 by 1400 |
| Ability card | `card` in `lib/profile.ts`. The model is `components/card/model.ts`, the crest and diamond are in `jewels.ts`, the hall around it is `arena.ts`, and its flames and sparks are `fire.ts` |
| Walkout before the card | `components/card/walkout.ts`, with its length in `timing.ts` |
| How a project is laid out | `components/case/Study.tsx`, used on each project's own page |
| Shirt numbers, names and the few words under each | `shirt` in `lib/projects.ts`. The colours and patterns are in `components/home/Kit.tsx` |
| What the board beside "I'm a" says | `words` in `components/home/Sign.tsx`, and the line for screen readers in `Hero.tsx` |
| Screenshots | `public/images/projects/<project>/`. Each has a full size and a `-900.webp` version |

`docs/CONTENT.md` records where each claim comes from. Update it when the content changes.

## How it works

- `components/home/Work.tsx` is the lockers. `lib/enter.ts` zooms into one with a view transition while the next page loads. Where a browser has none, or with reduced motion, the page just changes.
- The colours are at the top of `app/globals.css`, night first and then day. `.paper` is a white sheet for longer reading, and `.dusk` is the dark end of the page. `lib/match.ts` remembers which match a visitor chose.
- `components/ui/UpButton.tsx` is the round button in the corner. Its ring is how far down the page you are.
- The shirts under Skills come from `used` in `lib/profile.ts`, and About me from `profile` in the same file.
- The number beside the name in the header is how far down the page you are, as a match clock from 0 to 90.
- `components/home/Boards.tsx` stacks the pages under Experience and the tactics boards under Awards. Each stops under the header while the next slides over it.
- An intro (`components/ui/Intro.tsx`) marks out the pitch on the home page, once a visit, for about two seconds. Any key, click or scroll skips it, and it is left out with reduced motion.
- `components/ui/Cord.tsx` is the ball on the rope, and `components/ui/Cursor.tsx` the football that stands in for the mouse pointer. Its centre is the point that clicks. Typing fields keep the text cursor, and touch screens and reduced motion keep the browser's own. It is a popover, so that it stays above open dialogs, and it draws nothing while the mouse is still.
- The ability card is the only 3D on the site. It is built from code, with no model files, and loads the first time it is opened. `public/images/card/` holds the pictures used where there is no WebGL; retake them if the card changes.
- `public/images/link-preview-signature.jpg` is the picture in link previews. It is the first screen at 1200 by 630, without the header and buttons. Retake it if that changes, and give the file a new name, because LinkedIn and others can go on showing the old picture while the address is the same.

## Deploy

Any static host works: build with `npm run build` and publish `out/`. Set these when building:

| Variable | Example | Why |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://example.com` | Correct link previews and sitemap |
| `NEXT_PUBLIC_BASE_PATH` | `/Portfolio` | Only when served from a sub-path, such as a GitHub Pages project site |

On Vercel, import the repository and leave every setting as it is. The address is filled in for you.

`public/googledb22d55cd5131d57.html` proves to Google Search Console who owns the site. Keep it: without it the site is no longer verified.

### Visitor count

On Vercel the corner of every page and the footer can show how many different people have visited. It needs a Redis store to keep the number in:

1. In the Vercel project, open Storage and create an Upstash Redis database.
2. Connect it to this project for the Production environment. Vercel adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` itself.
3. Redeploy.

Until then, and on other hosts, both leave the count out. Only the production site counts, and robots are skipped. A person is counted once: their browser remembers it, and the server keeps a keyed hash of their address and browser in a form that can be counted but not read back. Two people on the same network with identical browsers count as one. No cookies are set. The code is in `app/api/visits/route.server.ts`.

### Contact form

On Vercel the form can send messages straight to the address in `lib/site.ts`, through [Resend](https://resend.com):

1. Sign up at Resend **with that same address**. Without a domain of your own, Resend only delivers to the address you signed up with.
2. Create an API key there, with sending access only.
3. In the Vercel project, open Settings, then Environment Variables. Add `RESEND_API_KEY` with the key, for Production, and redeploy.

Until then, and on other hosts, the form opens the visitor's own email app with the message written. Messages are not stored. With the Redis store connected, one visitor can send five an hour and everyone together sixty a day. The code is in `app/api/message/route.server.ts`.

## Link previews

A project with a cover picture needs a 1200 by 630 JPEG at `public/images/og/<slug>.jpg`. Several sites don't show WebP in link previews.
