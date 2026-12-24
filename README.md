# Gurkirat Singh Ater, portfolio

A static Next.js site set in a football stadium at night. You walk out as the floodlights come on, see the seven projects lined up on the pitch from above, and meet each one as a player with a shirt number. How a project works is drawn as a passing move.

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
| Ability card | `card` in `lib/profile.ts`. The model is `components/card/model.ts` |
| Shirt numbers | `shirt` in `lib/projects.ts` |
| Places in the line-up | `lineup` in `lib/stage.ts` |
| Screenshots | `public/images/projects/<project>/`. Each has a full size and a `-900.webp` version |

`docs/CONTENT.md` records where each claim comes from. Update it when the content changes.

## How the 3D works

- `components/stage/ground.ts` builds the pitch, stands, floodlights and ball from code. There are no model files.
- `lib/stage.ts` lists the camera shots, in metres. An element with `data-cue="above"` asks for that shot when it reaches the middle of the screen, and the camera travels between neighbouring cues as you scroll.
- `components/stage/props.ts` holds the shirts, trophies, flags, dust and confetti.
- `components/stage/Stadium.tsx` is the frame loop. It also plays the shot at goal in the contact section.
- The ability card has a 3D scene of its own, loaded the first time it is opened. The stadium stops drawing while it is up. `public/images/card/` holds the pictures used where there is no WebGL; retake them if the card changes.

The page is complete without it. The scene loads after the content, lowers its own resolution if frames are slow, and stops rendering while hidden. With reduced motion it holds still. Without WebGL, or with data saving on, a still picture takes its place.

## Deploy

Any static host works: build with `npm run build` and publish `out/`. Set these when building:

| Variable | Example | Why |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://example.com` | Correct link previews and sitemap |
| `NEXT_PUBLIC_BASE_PATH` | `/Portfolio` | Only when served from a sub-path, such as a GitHub Pages project site |

On Vercel, import the repository and leave every setting as it is. The address is filled in for you.

## Credits

- Design ideas, not code or assets, came from [bricelab.dev](https://bricelab.dev) by Brice Deguigne (by way of the 3D Atrium template by Pavan Joshi) and [therishithakor.com](https://therishithakor.com), which inspired the cut-out portrait and the layout of the ability card. The card's artwork and code are original.
- Typeface: Archivo, SIL Open Font License (`docs/ARCHIVO-OFL.txt`).
- J.A.R.V.I.S. extends the open-source project by Aditya Dewaskar (MIT), and M.E.D.I.Q. builds on the same engine. Both pages say so.
