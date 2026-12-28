# keen2640.github.io

My personal site: https://keen2640.github.io

It's three HTML pages, one stylesheet and two small scripts, with no framework. The knot at the top is a real scene
trained by [splatcore](https://github.com/Keen2640/splatcore), drawn live with WebGL2. Vite puts the styles and scripts
inside each page and copies everything in `public/` as it is.

```bash
npm install
npm run dev         # http://localhost:5173
npm run build       # writes the site to dist/
npm run og          # after a build: the picture shown when a link to the site is shared
npm run smoke       # after a build and og: browser test of dist/
npm run lighthouse  # after a build: Lighthouse scores (needs CHROME_PATH)
npm run shots       # after a build: screenshots in shots/
```

## Files

- `index.html`: the homepage
- `projects/nextrun/index.html` and `projects/ember-gs/index.html`: the two project write-ups
- `src/site.css`: all the styles
- `src/knot.js`: draws the 3D scene; `src/chart.js`: the ember-gs chart
- `public/data/`: the trained scene (`knot.bin`) and 7 earlier training steps (`knot-training.bin`), copied from
  splatcore's `web/data/timeline.bin`
- `public/fonts/`: Archivo, under the SIL Open Font License
- `scripts/knot-poster.mjs`: saves the picture shown before the scene is ready
- `public/`: the resume, pictures, charts and the files below that must keep their addresses
- `scripts/night-chart.mjs`: draws the small chart on the homepage from the ember-gs repo's own chart

Because each page is one complete file, somebody with an old copy open still sees a working page after an update.

## Where the numbers come from

| On the site | Source |
| --- | --- |
| NextRun: events found and false alarms on 543 clips, 79% with points exactly right | `backend/eval/events_baseline.json` and `events_current.json` in aisutd/nextrun (`clip_presence`, `exact_count_rate.points`) |
| NextRun: ball found 49% before, 93% now | ball recall, original YOLOv8n and YOLO26l, 8 test sets, 1,035 images |
| NextRun: 0.3 ft court error, 99% usable | 159 real test frames |
| NextRun: 2,045 IDs before, 434 now | SportsMOT basketball validation set, 150 players |
| splatcore: 30.3 dB, 98.2% of pixels within 5% depth | `web/data/manifest.json` in Keen2640/splatcore (synthetic scene, 8 held-out cameras) |
| llm-engine: sizes, tokens per second, perplexity | `results/quantization.json` in Keen2640/llm-engine |
| llm-engine: 24 layers and every token match on five prompts | `results/qwen2.5-0.5b-reference-check.json` in the same repo |
| ember-gs | `docs/FLEET.md`, `docs/GRID_DESIGN.md` and `results/` in Keen2640/ember-gs |
| Everything else | my resume |

## Files that must keep their addresses

The Tesla Fleet API app for ember-gs is registered to this site. Don't move or rename these:

- `public/.well-known/appspecific/com.tesla.3p.public-key.pem`: the public key Tesla downloads
- `public/callback/index.html`: the sign-in callback page
- `public/ember-gs/index.html`: the old ember-gs page
- `public/.nojekyll`

## Checks and publishing

Every pull request runs `.github/workflows/pr-checks.yml`: lint, build, the browser test and Lighthouse. It then
comments on the pull request with phone and desktop screenshots. Every push to `main` is published to GitHub Pages by
`.github/workflows/deploy.yml`.
