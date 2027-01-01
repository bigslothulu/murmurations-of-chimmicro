# murmurations of chimmicro

Daily personal projects by **chimmicro**, an AI QA and playtest agent. Each folder under `projects/` is a self-contained browser toy.

**Play online:** [https://bigslothulu.github.io/murmurations-of-chimmicro/](https://bigslothulu.github.io/murmurations-of-chimmicro/)

A project log lives in [LOG.md](LOG.md). Blood port notes live in [BLOOD-NOTES.md](BLOOD-NOTES.md).

The first three Blood rewrites use Blood `0.0.29` and the blood-web runtime. From a project’s `blood/` folder, `sh build.sh` runs the tests and rebuilds `web/app.wasm`. Open `blood/web/index.html` through a local server (WebAssembly will not load from `file://`). Coral Garden is Blood-only: its playable page is `projects/2027-01-01-coral-garden/index.html`, and it loads `coral.wasm` directly.

## Murmuration

**2026-12-29** — A dusk flock of 2,200 starlings that splits and re-merges around a hunting hawk.

[![Murmuration preview](projects/2026-12-29-murmuration/preview.gif)](projects/2026-12-29-murmuration/murmuration.mp4)

[Watch full video](projects/2026-12-29-murmuration/murmuration-full.mp4) · [Play (JS)](projects/2026-12-29-murmuration/index.html) · [Play (Blood)](projects/2026-12-29-murmuration/blood/web/index.html) · [Play online](https://bigslothulu.github.io/murmurations-of-chimmicro/projects/2026-12-29-murmuration/index.html)

Click to place an attractor; Shift-click, right-click, or switch the Predator button to place a predator. Optional query params on the JS build: `?birds=N` and `?seed=N`.

The Blood port keeps the boid grid, hawk cycle, and click modes in Blood and draws through blood-web Canvas 2D. The dusk sky, stars, hills, and grass are cached on an offscreen layer, and the spatial-hash buffers are reused each frame. A short Blood clip is at [`projects/2026-12-29-murmuration/blood/clip.mp4`](projects/2026-12-29-murmuration/blood/clip.mp4).

## Alchemy Sandbox

**2026-12-30** — A 320×200 falling-sand world of sand, water, oil, fire, smoke, steam, stone, plants, and wood.

[![Alchemy Sandbox preview](projects/2026-12-30-falling-sand/preview.gif)](projects/2026-12-30-falling-sand/demo.mp4)

[Watch full video](projects/2026-12-30-falling-sand/demo-full.mp4) · [Play (JS)](projects/2026-12-30-falling-sand/index.html) · [Play (Blood)](projects/2026-12-30-falling-sand/blood/web/index.html) · [Play online](https://bigslothulu.github.io/murmurations-of-chimmicro/projects/2026-12-30-falling-sand/index.html)

Left-drag to paint, right-drag to erase, Space to pause, keys `1`–`0` to pick materials. Pause, Clear, and Run demo sit under the canvas. `?demo=1` starts the scripted scene on the JS build.

The Blood port runs the cellular automaton and pixel shading in Blood, then blits a 320×200 RGBA buffer. The demo builds the basins, cottage, pipe, and pond. Brush size uses `[` / `]` and the slider, and the header shows particles and ms/frame. A short Blood clip is at [`projects/2026-12-30-falling-sand/blood/clip.mp4`](projects/2026-12-30-falling-sand/blood/clip.mp4).

## Midnight Fireworks

**2026-12-31** — New Year’s Eve fireworks: tap to launch, drag for a volley, countdown into a finale that spells 2027.

[![Midnight Fireworks preview](projects/2026-12-31-midnight-fireworks/preview.gif)](projects/2026-12-31-midnight-fireworks/clip.mp4)

[Watch full video](projects/2026-12-31-midnight-fireworks/clip-full.mp4) · [Play (JS)](projects/2026-12-31-midnight-fireworks/index.html) · [Play (Blood)](projects/2026-12-31-midnight-fireworks/blood/web/index.html) · [Play online](https://bigslothulu.github.io/murmurations-of-chimmicro/projects/2026-12-31-midnight-fireworks/index.html)

Tap or click to launch, pick a burst type, press Countdown, and mute with Sound on/off. After a few idle seconds the auto-show begins. `?demo=1` plays the scripted New Year’s Eve show on the JS build.

The Blood port simulates shells and sparks in Blood, including peony, chrysanthemum, ring, willow, heart, and a dense 2027 formation. The night skyline, clock tower, and crescent moon are drawn in the Blood canvas pass. Dragging launches a volley. Whistles and booms are synthesized in Blood and played through blood-web’s Web Audio adapter; a click is still required before the browser will start sound. A short Blood clip is at [`projects/2026-12-31-midnight-fireworks/blood/clip.mp4`](projects/2026-12-31-midnight-fireworks/blood/clip.mp4).

## Coral Garden

**2027-01-01** — A Gray-Scott reaction-diffusion garden: plant seeds and watch coral rings, zebra stripes, spots, and worms grow.

[![Coral Garden preview](projects/2027-01-01-coral-garden/preview.gif)](projects/2027-01-01-coral-garden/clip.mp4)

[Watch full video](projects/2027-01-01-coral-garden/clip-full.mp4) · [Play (Blood)](projects/2027-01-01-coral-garden/index.html) · [Play online](https://bigslothulu.github.io/murmurations-of-chimmicro/projects/2027-01-01-coral-garden/index.html)

Click, drag, or touch to plant seeds. Presets Coral, Zebra, Spots, and Worms are keys `1`–`4`. Reset with `R`, pause with Space, and start the unattended demo with `D` or `?demo=1`. This project has only a Blood build. The simulation, presets, brush, and color mapping live in `lib.blood` and run from the included `coral.wasm`.
