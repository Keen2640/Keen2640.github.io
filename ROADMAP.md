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
- Respect `prefers-reduced-motion`; keep the hero interactive but optional.
- Keep the deploy workflow working; don't add services that need secrets.
- **It must not look or read like a generated portfolio.** Avoid the stock tropes:
  numbered mono section kickers ("01 — About"), headlines whose second half
  is greyed out, glowing gradient blobs, faint grid backgrounds, pill chips for
  everything, cursor-spotlight cards, arrow-in-a-circle links, rotating "I build
  X" word swaps, and copy like "with numbers to back them", "let's talk",
  "what I reach for", rule-of-three phrasing and em-dash flourishes. Write like
  a person: plain, specific, first person, short.

## Backlog

### Showcase (do these first, in order)
- [x] **Redesign: give the site its own identity.** Rebuild the look and the copy
  around what Aniketh actually does: cameras reading basketball games, and
  numbers that were measured. Direction: sports-broadcast and box-score
  graphics crossed with a computer-vision debug view, done with restraint.
  - Type: a condensed display face with character for headings and big stats
    (self-hosted via Fontsource), a readable text face for body, tabular figures
    for every number. Drop the current Bricolage/Inter/JetBrains trio.
  - Color: near-black and chalk white with one ball-orange accent used rarely;
    no glows or gradient text. Add a light theme that follows the system.
  - Layout: an asymmetric editorial grid with real hierarchy and fewer boxes.
    Show stats as a box-score table, not a wall of cards. Experience as a clean
    list, skills as plain grouped text, not chips.
  - Hero: keep the interactive court and hand control, framed like a broadcast
    replay (scorebug-style HUD), with a one-line intro in his own voice.
  - Copy: rewrite every heading and paragraph per the rules above; keep every
    fact and number exactly as it is in `src/data.ts`.
  - Apply the same system to both case-study pages. This item may exceed the
    usual PR size; split it into focused commits (type and color, layout, hero,
    copy, case studies) and include before/after notes in the PR.
- [ ] NextRun eval explorer on `/projects/nextrun/`: an interactive chart of precision and recall per event type (shot, made shot, 3PT attempt, made 3, assist, offensive rebound), before vs. after, from the committed eval files in the public NextRun repo (`aisutd/nextrun`, `backend/eval/events_current.json` and `events_baseline.json`). Show the weak spots honestly (assists, rebounds), not just the wins.
- [ ] ember-gs interactive chart on `/projects/ember-gs/`: EV load through the night for the four charging strategies, from ember-gs `results/`. Hover for values; readable on a phone.
- [ ] Hero upgrade: shot streaks and a best-streak counter, a swish/rim animation on makes, and on phones a "tilt to aim" mode using device orientation (asks permission on iOS; off by default). Keep it optional and reduced-motion safe.
- [ ] Hand-control upgrade: a short on-screen tutorial the first time, a visible pinch indicator, and an open-palm gesture that resets the ball. Keep everything on-device.
- [ ] Smooth page transitions between the homepage and the case studies (View Transitions API, with a plain fallback), keeping the scroll position when you come back.
- [ ] Open Graph card image generated at build time (name, role and the court graphic), plus `og:`/Twitter tags and JSON-LD `Person` markup, so shared links look good on LinkedIn and iMessage.
- [ ] "How I measure" strip on the homepage: three short cards (test sets, baselines, reproducible commands) linking into the case studies. Only claims the case studies already support.
- [ ] JobFit case study (`/projects/jobfit/`) from the jobfit repo's committed results: classifier vs. baseline, the 24.4 → 7.2 ms query plan before and after, and the API latency numbers.
- [ ] AIOS case study (`/projects/aios/`) from the AIOS repo: the action pipeline (request → schema → confirm → run → log) as an interactive diagram.

### Quality and reliability
- [x] PR check workflow: run `npm ci`, `npm run lint`, `npm run build` on every pull request (deploy stays main-only)
- [x] Playwright smoke test in that workflow: page loads, no console errors, every nav link resolves, the Tesla key URL and `/callback/` still return 200 in the built `dist/`
- [x] Accessibility pass with axe-core: fix every serious/critical issue; visible focus styles; skip-to-content link
- [x] Lazy-load MediaPipe only when "Play with your hand" is turned on. It already was (dynamic `import()` in `handTracker.ts`); verified in the browser and now guarded by the smoke test. Hand-tracking errors are announced to screen readers.
- [x] Lighthouse (mobile) ≥ 95 for performance, accessibility, best practices and SEO; record scores in the PR. Measured 98-100 / 100 / 100 / 100; `npm run lighthouse` now enforces a budget on every PR.

### Content
- [x] ember-gs case-study page (`/projects/ember-gs`): the herding problem, the 2025 full-year results and the 2023 emergency replay, using the charts and numbers from the ember-gs repo (`docs/FLEET.md`, `results/`)
- [ ] llm-engine project card once that repo has a working CPU forward pass (link the benchmark, not plans)
- [x] NextRun case-study page built from the numbers already in `src/data.ts`
- [ ] "Notes" section: short engineering write-ups taken from project engineering logs (e.g. "Why net load, not demand, predicts grid emergencies")

### Polish
- [ ] Open Graph / Twitter card image and `og:` tags; JSON-LD `Person` markup
- [ ] `sitemap.xml` generated at build time; real 404 page
- [ ] Light/dark toggle that respects the system setting by default
- [ ] Print stylesheet so the page prints as a clean one-page summary
