# Gurkirat Singh Ater — portfolio

Computer Science (Co-op) student at the University of Guelph · Area of emphasis in Artificial
Intelligence · Intended minor in Statistics.

A static site generated from one content file. No framework, no backend, no API keys or
environment variables. The output is plain HTML, CSS and a small script, so it can be hosted
anywhere that serves files.

## Working on it

Requires Node.js 20.11 or later.

```bash
npm install          # installs playwright-core, used only by the browser tests
npm run dev          # builds to dist/ and serves it at http://localhost:4321, rebuilding on change
npm run build        # writes the site to dist/
```

To deploy, upload the contents of `dist/` to any static host (GitHub Pages, Netlify,
Cloudflare Pages, …). `.github/workflows/deploy.yml` publishes to GitHub Pages on every push
to `main` once Pages is enabled for the repository (Settings → Pages → Source: GitHub Actions).
Then set `person.siteUrl` in `content/site.mjs` so canonical and social-preview tags are generated.

## Where things live

| Path | What it is |
|---|---|
| `content/site.mjs` | Everything the site says: bio, projects, skills, education, links |
| `src/render.mjs` | HTML templates for the home page and case-study pages |
| `src/styles.css` | The design system: tokens, type, layout, components |
| `src/main.js` | Progressive enhancement: neural-network background, hero entrance, reveals, parallax, magnetic buttons, custom cursor, nav indicator, mobile menu, contact form, copy email |
| `public/` | Fonts, images and the icon, copied to `dist/` as they are |
| `scripts/` | Build, dev server, static checks and browser tests |
| `test/` | Unit tests (`node --test`) |

### Night and day, and the background

The site opens in night mode (cool near-black, electric-cyan accent). The clock switch in the
header flips to day mode (paper, deep-teal accent) for the rest of that visitor's session.
Colours for both modes are tokens at the top of `src/styles.css`.

Behind every page a canvas draws a neural constellation: nodes that drift, link up when close
and reach toward the pointer, with a few math and code glyphs floating through. It pauses when
the tab is hidden, uses fewer nodes on phones, and draws one still frame under
`prefers-reduced-motion`.

### The visitor counter

The corner badge and the visitor log show a unique-visitor count from the free Abacus counting
API (`person.visitorCounter` in `content/site.mjs`; set it to `null` to remove it). Each browser
is counted once. Open the site once with `?me` on each of your own browsers so your visits
aren't counted (`?me=off` undoes it). Visits from `localhost` go to a separate `-dev` counter.
If the API can't be reached, nothing about the counter shows.

### The contact form

Messages are delivered to `person.email` by FormSubmit (formsubmit.co). The very first message
triggers an activation email to that address; click its link once and every message after
arrives normally. Set `contact.form` to `false` to remove the form.

### Adding a project

Append an object to `projects` in `content/site.mjs`. `layout` picks how it
appears on the home page: `feature` (large, full width), `dark`
(complementary split on a dark band) or `brief` (compact). Every project also
gets a case-study page at `<slug>.html`. Put screenshots in `public/images/`
and list them in `gallery`; a project with `gallery: []` shows a system diagram
built from its `approach.steps` instead. The tests fail if a field the layout
needs, an image, or its alt text is missing.

### Optional settings

- `person.resume`: a path under `public/` (now `files/gurkirat-singh-ater-resume.pdf`).
  Set to `null` to hide every resume link.
- `person.siteUrl`: the deployed URL, for canonical and Open Graph tags.

## Checks

```bash
npm test             # content integrity, templates, and the static checks on a fresh build
npm run check        # build, then check links, anchors, images, alt text, headings, blocked names
npm run check:links  # the same, plus a live request to every external link
npm run test:visual  # opens every page in Chrome at 4 widths, saves screenshots to .visual/,
                     # and fails on sideways scrolling, console errors, broken images,
                     # a broken mobile menu or nav links that miss their section
npm run test:all     # all of the above, plus a reduced-motion browser pass
```

The browser tests use your installed Google Chrome through `playwright-core`;
no browser is downloaded. Set `CHROME_PATH` to use another Chromium build.

`scripts/blocklist.mjs` lists names that must never appear on the published
site. The checks scan `content/` and everything in `dist/` for them.

## Images

The M.E.D.I.Q. screenshots are from the real project running locally on its bundled synthetic
data. Projects without screenshots use the generated system diagram until real ones are added.

## Fonts

Newsreader (display), Inter (text) and JetBrains Mono (metadata), self-hosted
from `public/fonts/` (all under the SIL Open Font License). If they fail to
load, the stacks fall back to system fonts.

## Motion

Every animation uses the same easing and durations (the `--ease`, `--t-*`
tokens in `src/styles.css`), and only transform and opacity, so it stays on the
compositor. The hero plays one entrance once the fonts load; sections reveal
as they scroll in; screenshots are uncovered by a curtain in their project's
stage colour. All of it, including the neural background, is off under
`prefers-reduced-motion`; the background then draws a single still frame. Small
and touch screens skip the grain layer and the parallax, and run the background
with fewer nodes at a lower frame rate.
