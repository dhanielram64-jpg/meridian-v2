# MERIDIAN V2 — Time, without the noise.

A scrollytelling 3D site about mechanical watches that do not exist: one single-page shell with
five views — the Showcase at `/`, the Studio at `/studio`, the Atelier at `/atelier`, the
Maison at `/maison`, and a Lost time view for every other path — plus a 404.html copy of that
shell for static hosts.

**MERIDIAN is a fictional brand and all five watches are fictional objects.** Names, dial text,
calibre designations, copy and design are original demo content. Nothing can be bought, shipped
or serviced. Anyone reusing this project for a real brand must replace the brand name and story
before any commercial promotion.

## Run

    npm install
    npm run dev        # http://localhost:3000  (/ , /studio , /atelier , /maison)
    npm run build      # static dist/ (+ dist/404.html = copy of the shell)
    npm run preview    # serve dist/ on :4173

`dist/` is plain static files and makes zero external requests. Host it at the domain root and
rewrite unknown paths to `index.html` (or to `404.html`); the router resolves `/`, `/studio`,
`/atelier`, and falls back to Lost time. Fonts use absolute `/fonts/...` paths, so sub-path
hosting needs a `base` change in `vite.config.js`.

## Views

- `/` **Showcase** — five models (01 Origin, 02 Depth, 03 Orbit, 04 Split, 05 Veil) scrubbed by
  scroll, then **On the Wrist** (the Coda), plus the model rail, HUD and progress readouts.
  Scroll only: the story needs no clicks.
- `/studio` **The Studio** — drag the watch 360°, switch case, dial and strap, open hotspots,
  pick a model, and `Reserve` pushes it to the order drawer. The tray lives in `localStorage`
  (`meridian.tray.v1`); variants in `meridian.studio.v1`.
- `/atelier` **The Bench** — six craft chapters that assemble a watch, then **Fifty Years On**,
  an epilogue that ages the same watch fifty years.
- `/maison` **The Maison** — the house page: the five calibres, four stills from the build, the
  system (six palette swatches that copy their hex, the type specimen, the monogram grid), a
  "By the numbers" block read from `src/config/colophon.js`, and two editorial cards (private
  viewing, service for fifty years). No form, no backend.
- **Lost time** — every other path: no WebGL, blueprint poster, a live local clock in the
  reader's own timezone, a `Wind the watch` button, and links back to all four views.

## Where to edit

| What | Where |
| --- | --- |
| Routes, nav, titles, meta descriptions | `src/config/site.js` |
| Showcase chapters, ranges, copy | `src/config/showcase.js`, `index.html` |
| Studio model schema, prices, groups, hotspots | `src/config/models.js` |
| Theme tokens (field/ink/accent per route) | `src/core/theme.js`, `src/styles/base.css` |
| Story timelines | `src/story/showcase.js`, `src/story/coda.js`, `src/story/atelier.js` |
| 3D worlds (one per view) | `src/gl/worlds/showcase.js`, `studio.js`, `atelier.js`, `wrist.js` |
| Models and their parts | `src/gl/models/origin.js`, `variants.js`, `wrist.js`, `src/gl/watch.js` |
| Materials and procedural textures | `src/gl/materials.js`, `src/gl/env.js` |
| Particle dissolve, route wipes | `src/gl/particles.js`, `src/gl/wipe.js` |
| Stage, camera poses, world manager | `src/gl/stage.js`, `src/gl/keyframes.js`, `src/gl/router.js` |
| Chrome: header, index overlay, tray drawer, studio panel | `src/ui/header.js`, `indexOverlay.js`, `drawer.js`, `studio.js` |
| Styles | `src/styles/base.css`, `views.css`, `showcase.css`, `studio.css`, `atelier.css`, `motion.css` |
| §36 film frames, posters, manifest | `src/config/film.js`, `tools/film/render.mjs`, `src/gl/filmCapture.js`, `public/film/` |
| Shell markup for every view | `index.html` |

## Notes

- **No external requests.** No CDN, no font host, no analytics, no cookies, no forms, no audio,
  no backend, no third-party images or models. The only network action on the whole site is a
  `mailto:` draft the visitor's own mail app opens when they click `Request reservation →`.
- Every texture is drawn at runtime on a `<canvas>`; the poster and favicon are inline SVG.
- No post-processing: the studio look comes from PBR materials and a procedural PMREM
  environment built from eight emissive light cards.
- No WebGL, or JS disabled: the page shows the inline blueprint poster and the full vertical
  story document. Every word of copy is plain markup, so nothing is hidden behind JavaScript —
  only the 3D scene, the studio controls and the clocks need it.
- `prefers-reduced-motion` disables smooth scrolling, particles, idle drift, the balance wheel,
  fly-throughs and wipes; scrolling still drives camera, time, layers and ageing. Studio drag
  still works.
- Fonts: Archivo (variable, roman + italic) and IBM Plex Mono (400, 500) only, self-hosted in
  `public/fonts/` under the SIL Open Font License 1.1 — licences in `public/fonts/OFL-*.txt`.
- Built with Three.js, GSAP (ScrollTrigger) and Lenis. No other runtime dependencies.

## Checks

    node test/smoke.mjs              # geometry/material sanity + pure helpers, no browser
    node test/preview.mjs 0.13 0.58  # software-projects the scene to SVG stills in test/out/

The full audit is two steps. `tools/audit/run.mjs` drives the built site in Chromium (Playwright)
at seven viewports (375 → 1920) and writes screenshots plus `report.json`; `tools/audit/analyze.py`
reads those pixels back with PIL and asserts every gate (g1–g23). Zero violations is a pass.
`npm run audit` runs both. CI (`.github/workflows/audit.yml`) runs the same gates sharded per
viewport on every push that touches `src/`, `public/`, `index.html` or `tools/audit/`, and uploads
the screenshots as an artifact.

Probe it locally without CI:

    npm run build
    npm run preview &                 # serves dist/ on http://127.0.0.1:4173
    npm run audit                     # run.mjs then analyze.py, against :4173

    AUDIT_GATES=base npm run audit    # one shard only (base | base2 | new | all)
    AUDIT_URL=https://host npm run audit   # point the probe at any deployment
    AUDIT_OUT=audit-out/myrun AUDIT_GATES=base node tools/audit/run.mjs
