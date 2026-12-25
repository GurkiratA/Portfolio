# Gurkirat Singh Ater, portfolio

A static Next.js site set in a football stadium. It opens as a day match in full colour, and pulling the ball on the rope turns it into a night match. You walk out of the tunnel, see the seven projects play a match from above, and pick one to meet it as a player and read everything about it. How a project works is drawn as a passing move.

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
| `npm run verify` | Browser checks: every page at eight sizes, links, keyboard, clock, resume, gallery, menu, 3D and fallbacks. Needs Playwright with Chromium on the machine |
| `npm run check` | Typecheck, build and verify |
| `npm run resume` | Prints `docs/resume.html` to the PDF visitors download |

## Change the content

| To change | Edit |
| --- | --- |
| Name, headline, email, links | `lib/site.ts` |
| Projects and case studies | `lib/projects.ts` |
| Experience, skills, awards, certificates | `lib/profile.ts`. A certificate's picture goes in `public/images/certificates` as WebP, and its file name in `picture` |
| Resume | `docs/resume.html`, then `npm run resume`. Keep the phone number and address out of it |
| Privacy and credits | `app/privacy/page.tsx`. Update it whenever the site starts to keep, send or count something new, and `public/licenses.txt` when a library is added |
| Portrait | Replace `public/images/profile/gurkirat-singh-ater-cutout.webp`, a cut-out with a transparent background, 792 by 1400 |
| Ability card | `card` in `lib/profile.ts`. The model is `components/card/model.ts`, the crest and diamond are in `jewels.ts`, the hall around it is `arena.ts`, and its flames and sparks are `fire.ts` |
| Walkout before the card | `components/card/walkout.ts`, with its length in `timing.ts` |
| How a project is laid out | `components/case/Study.tsx`, used on the landing page and on each project's own page |
| Shirt numbers | `shirt` in `lib/projects.ts` |
| Places in the line-up | `lineup` in `lib/stage.ts` |
| Screenshots | `public/images/projects/<project>/`. Each has a full size and a `-900.webp` version |

`docs/CONTENT.md` records where each claim comes from. Update it when the content changes.

## How the 3D works

- Everything is built from code. There are no model files. `components/stage/ground.ts` is the pitch, stands, floodlights and ball, `roof.ts` the roof and scoreboard, and `crowd.ts` the fans, one in nearly every seat.
- `components/stage/match.ts` is the match: every pass, run and shot, worked out from the time alone, so it repeats exactly. The other team are the Bugs. `figure.ts` models the players and moves their limbs.
- `lib/stage.ts` lists the camera shots, in metres. An element with `data-cue="above"` asks for that shot when it reaches the middle of the screen, and the camera travels between neighbouring cues as you scroll.
- `components/stage/props.ts` holds the flags, dust and confetti. `trophies.ts` holds the two trophies.
- `components/stage/Stadium.tsx` is the frame loop. Each shot in `lib/stage.ts` names an act, and the loop moves the players for it: the match, one player and their tricks, a ball or a runner that keeps pace with the scroll, the team photograph, or the penalty.
- From above, the players are drawn 3.4 times life size so that they can be told apart, and the goals grow with them (`TALL` and `BIG` in `components/stage/match.ts`).
- `lib/names.ts` puts each name in the line-up beside its player, clear of the other names and the text.
- The penalty repeats until a visitor shoots. From then the keeper guesses a side, so some shots are saved.
- An intro (`components/ui/Intro.tsx`) plays on the home page once a visit while the stadium loads. It ends with a walk out of the players' tunnel, and the page appears at the mouth of it. `gate` in `lib/stage.ts` is the tunnel's size and place. Any key, click or scroll skips the lot, and it is left out with reduced motion.
- So that nothing freezes while it loads, the stadium is built in short steps, one a frame (`steps.ts`). Meanwhile every finished part is drawn once out of sight, which gets the graphics card ready before the first real frame. `stage.built` counts that work, and the loading screen's number follows it.
- The stadium has no buttons of its own. Press the stands for a wave, press the roof to put the lamps out, press a player for a trick, or drag to look around. The crowd also starts a wave by itself. With reduced motion set on the device, it holds still.
- The site is a night match until a visitor pulls the football on the rope (`components/ui/Cord.tsx`), which starts a day match: the light theme. `lib/match.ts` remembers the choice, the colours are at the top of `app/globals.css`, and `uDay` brings the sun into the 3D.
- `public/images/stage/` holds frames of the same scene, by night and by day. They are used behind the awards, and wherever there is no 3D. The four `tunnel` pictures show the start of the walk, for a visitor who is on the page before the stadium is ready. Retake them if the tunnel changes.
- `components/ui/Cursor.tsx` is the football that stands in for the mouse pointer. Its centre is the point that clicks. Typing fields keep the text cursor, and touch screens and reduced motion keep the browser's own. It is a popover, so that it stays above open dialogs, and it draws nothing while the mouse is still.
- The ability card has a 3D scene of its own, loaded the first time it is opened. The stadium stops drawing while it is up. `public/images/card/` holds the pictures used where there is no WebGL; retake them if the card changes.

The page is complete without it. The scene loads after the content, lowers its own resolution if frames are slow, and stops rendering while hidden. With reduced motion it holds still. If that is not enough, it draws fewer fans. Players far from the camera use a lighter body, and those out of view are skipped (`commit` in `components/stage/figure.ts`). Without WebGL or a working graphics card, or with data saving on, a still picture takes its place. To see the 3D on such a machine, run `sessionStorage.stage = 'on'` in the browser console and reload.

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
