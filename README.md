# Gurkirat Singh Ater, portfolio

A static Next.js site built around one interactive 3D object: an optical instrument that comes apart. Each layer stands for a featured project. The ring measures (Vela), the iris stays shut until a clinician opens it (M.E.D.I.Q.), the lens sees (HoloHand) and the core listens (J.A.R.V.I.S.).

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
| Headshot | Replace `public/images/profile/gurkirat-singh-ater.webp` (4:5) |
| Screenshots | `public/images/projects/<project>/`. Each has a full size and a `-900.webp` version |

`docs/CONTENT.md` records where each claim comes from. Update it when the content changes.

## How the 3D works

- `components/stage/parts.ts` builds the geometry and the studio lighting from code. There are no model files.
- `lib/stage.ts` lists the poses. An element with `data-cue="lens"` asks for the `lens` pose when it reaches the middle of the screen, and the scene blends between neighbouring cues as you scroll.
- `components/stage/Instrument.tsx` is the frame loop.

The page is complete without it. The scene loads after the content, lowers its own resolution if frames are slow, and stops rendering while hidden. With reduced motion it holds still. Without WebGL, or with data saving on, a still picture takes its place.

## Deploy

Any static host works: build with `npm run build` and publish `out/`. Set these when building:

| Variable | Example | Why |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://example.com` | Correct link previews and sitemap |
| `NEXT_PUBLIC_BASE_PATH` | `/Portfolio` | Only when served from a sub-path, such as a GitHub Pages project site |

On Vercel, import the repository and set only the first one.

## Credits

- Design ideas, not code or assets, came from [bricelab.dev](https://bricelab.dev) by Brice Deguigne (by way of the 3D Atrium template by Pavan Joshi) and [therishithakor.com](https://therishithakor.com).
- Typeface: Archivo, SIL Open Font License (`docs/ARCHIVO-OFL.txt`).
- J.A.R.V.I.S. extends the open-source project by Aditya Dewaskar (MIT), and M.E.D.I.Q. builds on the same engine. Both pages say so.
