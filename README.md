# Gurkirat Singh Ater, portfolio

A static Next.js site set in a football stadium at night. You walk out as the floodlights come on, see the seven projects play a match from above, and meet each one as a player with a shirt number. How a project works is drawn as a passing move.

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
| `npm run verify` | Browser checks: every page at six sizes, links, downloads, gallery, menu, 3D and fallbacks. Needs Playwright with Chromium on the machine |
| `npm run check` | Typecheck, build and verify |

## Change the content

| To change | Edit |
| --- | --- |
| Name, headline, email, links | `lib/site.ts` |
| Projects and case studies | `lib/projects.ts` |
| Experience, skills, awards, certificates | `lib/profile.ts` |
| Resume | Replace `public/files/Gurkirat-Singh-Ater-Resume.pdf` |
| Portrait | Replace `public/images/profile/gurkirat-singh-ater-cutout.webp`, a cut-out with a transparent background, 792 by 1400 |
| Ability card | `card` in `lib/profile.ts`. The model is `components/card/model.ts`, the crest and diamond are in `jewels.ts` |
| Walkout before the card | `components/card/walkout.ts`, with its length in `timing.ts` |
| Shirt numbers | `shirt` in `lib/projects.ts` |
| Places in the line-up | `lineup` in `lib/stage.ts` |
| Screenshots | `public/images/projects/<project>/`. Each has a full size and a `-900.webp` version |

`docs/CONTENT.md` records where each claim comes from. Update it when the content changes.

## How the 3D works

- Everything is built from code. There are no model files. `components/stage/ground.ts` is the pitch, stands, floodlights and ball, `roof.ts` the roof and scoreboard, and `crowd.ts` the fans, one in nearly every seat.
- `components/stage/match.ts` is the match: every pass, run and shot, worked out from the time alone, so it repeats exactly. The other team are the Bugs. `figure.ts` models the players and moves their limbs.
- `lib/stage.ts` lists the camera shots, in metres. An element with `data-cue="above"` asks for that shot when it reaches the middle of the screen, and the camera travels between neighbouring cues as you scroll.
- `components/stage/props.ts` holds the flags, dust and confetti. `trophies.ts` holds the two trophies.
- `components/stage/Stadium.tsx` is the frame loop. It also plays the penalty in the contact section, which repeats, and starts again when Take a Shot is pressed.
- The ability card has a 3D scene of its own, loaded the first time it is opened. The stadium stops drawing while it is up. `public/images/card/` holds the pictures used where there is no WebGL; retake them if the card changes.

The page is complete without it. The scene loads after the content, lowers its own resolution if frames are slow, and stops rendering while hidden. With reduced motion it holds still. If that is not enough, it draws fewer fans. Without WebGL or a working graphics card, or with data saving on, a still picture takes its place. To see the 3D on such a machine, run `sessionStorage.stage = 'on'` in the browser console and reload.

## Deploy

Any static host works: build with `npm run build` and publish `out/`. Set these when building:

| Variable | Example | Why |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://example.com` | Correct link previews and sitemap |
| `NEXT_PUBLIC_BASE_PATH` | `/Portfolio` | Only when served from a sub-path, such as a GitHub Pages project site |

On Vercel, import the repository and leave every setting as it is. The address is filled in for you.
