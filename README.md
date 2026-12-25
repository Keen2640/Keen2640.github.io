# keen2640.github.io

Personal site for Aniketh Sriramoju, live at https://keen2640.github.io: CS at UT Dallas, computer vision, ML and full-stack software.

Built with React, TypeScript, Vite and [Motion](https://motion.dev). The hero is a canvas half-court drawn like a
computer-vision overlay (tracked player IDs, ball and rim detections, a perspective-mapped court). Visitors can grab
the ball and flick it at the rim with a mouse or a finger, or turn on **Play with your hand**: MediaPipe's hand
landmarker runs in the browser on the webcam feed; pinch to grab, flick up, let go to shoot. No video leaves the device.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/
npm run preview  # serve the build locally
npm run smoke    # after a build: browser smoke test of dist/ (see below)
npm run lighthouse  # after a build: Lighthouse budget, mobile, median of 3 runs (needs CHROME_PATH)
npm run shots    # after a build: phone and desktop screenshots of every page in shots/
```

## Checks on every pull request

Each PR also gets one bot comment, updated on every push, with phone and desktop
screenshots of every page (click for the full page) and the Lighthouse scores. The
images are stored on the `pr-previews` branch, which is never deployed.

`.github/workflows/pr-checks.yml` runs `npm run lint`, `npm run build`, `npm run smoke` and `npm run lighthouse` on each PR.
The Lighthouse budget (`scripts/lighthouse.mjs`) fails a PR if the median mobile score drops below 90 for
performance or 95 for accessibility, best practices or SEO. It serves `dist/` gzip-compressed like GitHub Pages,
so the simulated slow network sees the same bytes real visitors download.
The smoke test (`scripts/smoke.mjs`) serves `dist/` and checks in Chromium, at 375 px and 1280 px in light
and dark mode, that the page loads without console errors, every `#section` link has a target, nothing is
cut off at the screen edge (the page clips horizontal overflow, so a too-wide element would otherwise
disappear silently), there are no serious or critical axe-core accessibility violations, the first Tab
press reveals the skip link and focused links show an outline, a first visit downloads nothing off-site and
not the ~150 kB MediaPipe bundle (it loads only when "Play with your hand" is pressed), hand tracking that
can't load shows an announced fallback message, and the Tesla key, `/callback/` and `/ember-gs/` URLs still
resolve.

## Pages

- `/`: the portfolio (`index.html`, `src/App.tsx`)
- `/projects/ember-gs/`: the ember-gs case study. Every number is in `src/case/emberGsData.ts`, each with the file in
  the ember-gs repo it comes from; the charts in `public/projects/ember-gs/` are that repo's `docs/img/` SVGs.
- `/projects/ember-gs/`: the night demo (`src/demos/GridDemo.tsx`) and the full-year chart
  (`src/demos/YearChart.tsx`). `src/demos/fleetYear.ts` is generated from ember-gs
  `results/fleet_2025_1000000_k1.14.json` by `node scripts/gen-fleet-year.mjs <path>`; its per-night
  averages equal the table in ember-gs `docs/FLEET.md`.
- `/projects/nextrun/`: the NextRun case study. Headline numbers and bullet points come from `nextrun` in
  `src/data.ts`; the results table (`src/case/nextrunData.ts`) restates the source table below. The eval
  explorer (`src/demos/EvalExplorer.tsx`) uses `src/demos/nextrunEval.ts`, the `clip_presence` counts copied
  from `backend/eval/events_baseline.json` and `events_current.json` in aisutd/nextrun@2167be1.

Case studies share `src/case/components.tsx` and one entry (`src/case/main.tsx`); each page's HTML picks its
component with `<div id="root" data-page="...">`.

Each page is a separate Vite entry (`vite.config.ts`), and the smoke test checks all of them.

## Where the content comes from

All text lives in `src/data.ts`. Every claim comes from Aniketh's resume, and the NextRun numbers come from the
recorded test-set evaluations in the NextRun repo (`backend/eval`, read by `backend/src/nextrun_cv/model_metrics.py`):

| On the site | Source |
| --- | --- |
| 95% of shots caught, 0 false shots | shot recall 0.952 / precision 1.0 on 543 labelled NBA clips |
| 79% of clips with points exactly right | `exact_count_rate.points` = 0.794 on the same clips |
| Missed-ball rate 51% → 7% | ball recall 0.49 (original YOLOv8n) → 0.93 (YOLO26l), 8 test sets, 1,035 images |
| 0.3 ft median court-mapping error, 99% usable | 159 real test frames |
| Track IDs 2,045 → 434 for 150 players | SportsMOT basketball val, first tracker vs. current |

The llm-engine card's numbers come from that repo's committed results: `results/qwen2.5-0.5b-reference-check.json`
(layer-by-layer check), `results/matmul-avx2.json` (3.4x decoding, 16x prefill) and `results/matmul-neon.json`
(6-10x on GitHub's ARM runner) and `results/quantization.json` (1,885 → 501 / 265 MiB, 2.5x / 2.9x decoding,
+0.3% / +19% perplexity; 3.8x = 1,885 / 501). The "How I measure" cards (`measures` in `src/data.ts`) point at the
pages that show each claim: the NextRun eval explorer, the ember-gs case study and llm-engine's `results/`. AIOS's "y/N" is its README's human-in-the-loop approval for risky actions.

The email address is hidden until `profile.email` in `src/data.ts` is set.

## Deploy

Every push to `main` builds the site and publishes it with GitHub Pages (`.github/workflows/deploy.yml`) at
https://keen2640.github.io.

### Files that must keep their URLs

This repo is also the web origin registered for the ember-gs Tesla Fleet API app, so `public/` carries:

- `public/.well-known/appspecific/com.tesla.3p.public-key.pem`: the app's public key, which Tesla fetches
- `public/callback/index.html`: the OAuth callback page
- `public/ember-gs/index.html`: the old ember-gs landing page

Don't move or rename them.

### Optional: a custom domain

A domain such as anikethsriramoju.com costs about $10–12 a year at a registrar. After buying one, add four `A`
records for `@` (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) and a `CNAME` for
`www` pointing to `keen2640.github.io`, then:

```bash
gh api -X PUT repos/Keen2640/Keen2640.github.io/pages -f cname=anikethsriramoju.com
gh workflow run deploy.yml -R Keen2640/Keen2640.github.io
```

Note that this moves the Tesla key and callback to the new domain too, so the Tesla app's allowed origin would
need updating.
