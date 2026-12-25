# MERIDIAN 01 — Time, without the noise.

A scrollytelling 3D site about mechanical watches that do not exist: one single-page shell with
four views — the Showcase at `/`, the Studio at `/studio`, the Atelier at `/atelier`, and a
Lost time view for every other path — plus a 404.html copy of that shell for static hosts.

**MERIDIAN is a fictional brand and all five watches are fictional objects.** Names, dial text,
calibre designations, copy and design are original demo content. Nothing can be bought, shipped
or serviced. Anyone reusing this project for a real brand must replace the brand name and story
before any commercial promotion.

## Run

    npm install
    npm run dev        # http://localhost:3000  (/ , /studio , /atelier)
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
- **Lost time** — every other path: no WebGL, blueprint poster, two ways back in.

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
| Shell markup for every view | `index.html` |

## Notes

- **No external requests.** No CDN, no font host, no analytics, no cookies, no forms, no audio,
  no backend, no third-party images or models. The only network action on the whole site is a
  `mailto:` draft the visitor's own mail app opens when they click `Request reservation →`.
- Every texture is drawn at runtime on a `<canvas>`; the poster and favicon are inline SVG.
- No post-processing: the studio look comes from PBR materials and a procedural PMREM
  environment built from eight emissive light cards.
- No WebGL, or JS disabled: the page falls back to the blueprint poster and the full vertical
  story document.
- `prefers-reduced-motion` disables smooth scrolling, particles, idle drift, the balance wheel,
  fly-throughs and wipes; scrolling still drives camera, time, layers and ageing. Studio drag
  still works.
- Fonts: Archivo (variable, roman + italic) and IBM Plex Mono (400, 500) only, self-hosted in
  `public/fonts/` under the SIL Open Font License 1.1 — licences in `public/fonts/OFL-*.txt`.
- Built with Three.js, GSAP (ScrollTrigger) and Lenis. No other runtime dependencies.

## Checks

    node test/smoke.mjs              # geometry/material sanity, no browser
    node test/preview.mjs 0.13 0.58  # software-projects the scene to SVG stills in test/out/
