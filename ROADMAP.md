# Site roadmap

Improvements land as reviewed pull requests, one a day. The bar: every PR
should make the site noticeably better, something a recruiter would see in
the first ten seconds or a real step up in quality. A tidy checkbox isn't
enough on its own. Pick the first unchecked item in **Showcase** (fall back to
the other lists when it's blocked), do it properly (build, lint, check it in
a browser) and tick it here in the same PR. If an item is small, finish the
next one too. Add new ideas at the bottom of the right list.

## Rules for every change

- **Never move, rename or delete** `public/.well-known/appspecific/com.tesla.3p.public-key.pem`,
  `public/callback/index.html`, `public/ember-gs/index.html` or `public/.nojekyll`.
  The Tesla Fleet API app depends on these URLs.
- **Every claim stays traceable** (see README): resume facts, or numbers from a
  project's committed results. No invented metrics, testimonials or employers.
- **No new personal details.** `profile.email` stays `null` until Aniketh sets it.
- `npm run build` and `npm run lint` must pass. Check the page at phone width
  (375 px) and desktop width, in light and dark, before opening the PR.
- Nothing moves by itself: no scroll reveals, count-ups, looping video or pulsing dots. The page may move in answer to the visitor
  (scrolling, dragging, clicking), like the name going into the top bar and the stacking panels in `src/motion.ts`. Pictures stay still.
- Keep the deploy workflow working; don't add services that need secrets.
- **Keep the look the owner likes**: the dark navy theme, the layout and the demos stay.
  The owner rejected a plain redesign twice and also rejected the self-playing
  animations, the basketball court game, the tour and the fake terminal.
- **No template look.** The owner wants it to read as made by a person. Keep out: numbered section labels, two-tone
  slogan headings, pill tags and badges, tiny uppercase or monospace labels, glows, gradient text, background grids,
  cards that follow the mouse, rows of stat tiles, and drawings of made-up dashboards. Headings say what the section is.
- **Make projects playable.** New work should favor real, interactive demos built from
  committed results over more text.
- Write copy plainly and in first person; avoid filler phrases.
- **Look at the preview.** Every PR gets an automatic comment with phone and desktop
  screenshots of each page and the Lighthouse scores. Read it after CI finishes and fix
  anything that looks off before asking for review; mention what you checked in the PR.

## Backlog

### Showcase (do these first, in order)
- [x] Playable demos on the homepage: ember-gs "one night on the Texas grid" (the real Aug 12, 2025 curves for all four strategies, animated, scrubbable), an AIOS agent replay (plan, schema check, y/N confirmation, run, log), and animated JobFit query bars.
- [x] NextRun eval explorer on `/projects/nextrun/`: an interactive chart of precision and recall per event type (shot, made shot, 3PT attempt, made 3, assist, offensive rebound), before vs. after, from the committed eval files in the public NextRun repo (`aisutd/nextrun`, `backend/eval/events_current.json` and `events_baseline.json`). Show the weak spots honestly (assists, rebounds), not just the wins. Done: recall/precision dumbbells for six events, and all 543 clips as squares by outcome (first version vs current), with a table view.
- [x] ember-gs interactive chart on `/projects/ember-gs/` (reuse `src/demos/GridDemo.tsx`, add the full-year view): EV load through the night for the four charging strategies, from ember-gs `results/`. Hover for values; readable on a phone. Done: the night demo replaces the static chart, and a 364-night chart (EV peak, 15-min jump, added grid peak, cost) with hover, drag and arrow keys.
- [x] Hero upgrade: shot streaks and a best-streak counter, a swish/rim animation on makes, and on phones a "tilt to aim" mode using device orientation (asks permission on iOS; off by default). Keep it optional and reduced-motion safe. Done: streak / best streak (best kept in localStorage), swish net + shock ring + sparks on makes, rim clank on misses, tilt-to-aim on phones and the same aim mode on the arrow keys (the game is now keyboard-playable), and colliding ID labels fade instead of piling up.
- [x] Hand-control upgrade: a short on-screen tutorial the first time, a visible pinch indicator, and an open-palm gesture that resets the ball. Keep everything on-device. Done: a 3-step tutorial that ticks off as you do each step (remembered once finished), a cursor ring that closes as you pinch, and a held open palm (0.7 s, with a progress ring) that resets the ball; gesture math in `src/hero/gestures.ts` with Node tests on synthetic hands, and the smoke test plays a scripted hand end to end.
- [x] Smooth page transitions between the homepage and the case studies (View Transitions API, with a plain fallback), keeping the scroll position when you come back. Done: cross-document view transitions (fade, lift and blur) in `index.css`, off for reduced motion; the browser restores scroll on Back. Sections now reveal with a soft blur and the nav's active pill glides between sections.
- [x] Open Graph card image generated at build time (name, role and the court graphic), plus `og:`/Twitter tags and JSON-LD `Person` markup, so shared links look good on LinkedIn and iMessage. Done: `npm run og` screenshots the built hero (name, role, live court) into `dist/og-card.png` in deploy and PR checks; every page has og:image + `summary_large_image`, the homepage a JSON-LD Person.
- [x] "How I measure" strip on the homepage: three short cards (test sets, baselines, reproducible commands) linking into the case studies. Only claims the case studies already support. Done: held-out test sets (543 NextRun clips), honest baselines (364 ember-gs nights, the 0.2-point forecaster) and reproducible numbers (llm-engine's 24/24 layers), each linking to the page that shows it.
- [ ] JobFit case study (`/projects/jobfit/`) from the jobfit repo's committed results: classifier vs. baseline, the 24.4 → 7.2 ms query plan before and after, and the API latency numbers.
- [ ] AIOS case study (`/projects/aios/`) from the AIOS repo: the action pipeline (request → schema → confirm → run → log) as an interactive diagram.
- [ ] llm-engine tokenizer playground: compile llm-engine's own byte-level BPE tokenizer (C++17) to WebAssembly with Emscripten and let visitors type text and watch it split into Qwen2 tokens live (colored chips, token ids, count), lazy-loaded only when the section scrolls into view. Build the WASM in CI from the llm-engine repo at a pinned commit; link the source.
- [ ] llm-engine benchmark chart on the card or a case study: the reference vs. SIMD matmul numbers from llm-engine's committed benchmark output and engineering log, animated, with the command that reproduces them. Keep the card's phase count in sync with llm-engine's ROADMAP.md.
- [ ] "Built in public" changelog: a `/changelog/` page and a small "updated N days ago · what changed" pill in the hero, generated at build time from merged pull requests (GitHub API with the workflow's own token in deploy.yml, no secrets), each entry with its one-line summary and date.
- [ ] Command palette (Cmd/Ctrl+K, and a button on phones): jump to any section, case study, demo or repo; fully keyboard and screen-reader accessible.
- [ ] Case-study scrollytelling: on `/projects/nextrun/`, pin the clip and step through detect → track → court mapping → events as you scroll, each step backed by a number from the evals.

### Quality and reliability
- [x] PR check workflow: run `npm ci`, `npm run lint`, `npm run build` on every pull request (deploy stays main-only)
- [x] Playwright smoke test in that workflow: page loads, no console errors, every nav link resolves, the Tesla key URL and `/callback/` still return 200 in the built `dist/`
- [x] Accessibility pass with axe-core: fix every serious/critical issue; visible focus styles; skip-to-content link
- [x] Lazy-load MediaPipe only when "Play with your hand" is turned on. It already was (dynamic `import()` in `handTracker.ts`); verified in the browser and now guarded by the smoke test. Hand-tracking errors are announced to screen readers.
- [x] Lighthouse (mobile) ≥ 95 for performance, accessibility, best practices and SEO; record scores in the PR. Measured 98-100 / 100 / 100 / 100; `npm run lighthouse` now enforces a budget on every PR.

### Content
- [x] ember-gs case-study page (`/projects/ember-gs`): the herding problem, the 2025 full-year results and the 2023 emergency replay, using the charts and numbers from the ember-gs repo (`docs/FLEET.md`, `results/`)
- [x] llm-engine project card once that repo has a working CPU forward pass (link the benchmark, not plans)
- [x] splatcore demo panel: the live 3D viewer from keen2640.github.io/splatcore/ embedded with `?embed`, poster first and loaded only when the panel scrolls into view (click to load with reduced motion or Data Saver). Numbers from the splatcore README and `web/data/manifest.json`.
- [x] NextRun case-study page built from the numbers already in `src/data.ts`
- [ ] "Notes" section: short engineering write-ups taken from project engineering logs (e.g. "Why net load, not demand, predicts grid emergencies")

### Polish
- [ ] Open Graph / Twitter card image and `og:` tags; JSON-LD `Person` markup
- [ ] `sitemap.xml` generated at build time; real 404 page
- [ ] Light/dark toggle that respects the system setting by default
- [ ] Print stylesheet so the page prints as a clean one-page summary
