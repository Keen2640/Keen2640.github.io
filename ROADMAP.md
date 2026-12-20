# Site roadmap

Improvements land one at a time as reviewed pull requests. Each PR picks the
first unchecked item, does it properly (build, lint, check it in a browser),
and ticks it here in the same PR. Add new ideas at the bottom.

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

## Backlog

### Quality and reliability
- [x] PR check workflow: run `npm ci`, `npm run lint`, `npm run build` on every pull request (deploy stays main-only)
- [x] Playwright smoke test in that workflow: page loads, no console errors, every nav link resolves, the Tesla key URL and `/callback/` still return 200 in the built `dist/`
- [x] Accessibility pass with axe-core: fix every serious/critical issue; visible focus styles; skip-to-content link
- [x] Lazy-load MediaPipe only when "Play with your hand" is turned on. It already was (dynamic `import()` in `handTracker.ts`); verified in the browser and now guarded by the smoke test. Hand-tracking errors are announced to screen readers.
- [x] Lighthouse (mobile) ≥ 95 for performance, accessibility, best practices and SEO; record scores in the PR. Measured 98-100 / 100 / 100 / 100; `npm run lighthouse` now enforces a budget on every PR.

### Content
- [x] ember-gs case-study page (`/projects/ember-gs`): the herding problem, the 2025 full-year results and the 2023 emergency replay, using the charts and numbers from the ember-gs repo (`docs/FLEET.md`, `results/`)
- [ ] llm-engine project card once that repo has a working CPU forward pass (link the benchmark, not plans)
- [ ] NextRun case-study page built from the numbers already in `src/data.ts`
- [ ] "Notes" section: short engineering write-ups taken from project engineering logs (e.g. "Why net load, not demand, predicts grid emergencies")

### Polish
- [ ] Open Graph / Twitter card image and `og:` tags; JSON-LD `Person` markup
- [ ] `sitemap.xml` generated at build time; real 404 page
- [ ] Light/dark toggle that respects the system setting by default
- [ ] Print stylesheet so the page prints as a clean one-page summary
