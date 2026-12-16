# satendra2rajput.com — Angular 22 + SCSS

Light, bento-card portfolio: rotating hero headline, scroll reveals, a Serotask mini-preview,
a company-branded timeline with auto-calculated durations, a draggable Angular-libraries slider
with copy-to-clipboard `npm i` commands, and a light/dark toggle.

## Run

```bash
npm install
npm start          # http://localhost:4200
npm run build      # production build → dist/
```

### Requirements (Angular 22)

| | |
|---|---|
| Node.js | `^22.12.0` or `>=24` (Angular 22 dropped Node 20) — check with `node -v` |
| TypeScript | `~6.0` (installed by `npm install`; Angular 22 only accepts 6.0.x) |
| Angular | `^22.0.0` — all `@angular/*` packages must be on the same major version |
| zone.js | **not used** — the app is zoneless (Angular 22's default) |

If `npm install` complains about peer dependencies, you most likely have an older
`node_modules`/`package-lock.json` from an earlier version of this project — delete both
and run `npm install` again. If you use a global CLI, `ng version` should show 22.x.

### Troubleshooting

| Error | Cause / fix |
|---|---|
| `TS2307: Cannot find module '@angular/router'` (followed by many `NG1010 'imports' must be an array…`) | `@angular/router` isn't in `node_modules`. Run `rm -rf node_modules package-lock.json && npm install` **in this folder**. If you copied only `src/` into another project, copy this project's `package.json` too (or `npm i @angular/router@^22`). `npm start` / `npm run build` now run `scripts/check-install.mjs` first and tell you exactly what's missing. |
| `npm ERR! ERESOLVE … peer typescript` | An old `node_modules`/`package-lock.json` from the Angular 20 version of this project — delete both and `npm install`. Angular 22 needs TypeScript 6.0.x. |
| `The engine "node" is incompatible` / odd CLI errors | Use Node 22.12+ or 24+ (`node -v`). |
| UI doesn't update after changing a field | The app is zoneless — keep template state in a `signal()` (see below). |

### Zoneless, signals-first

There is no `zone.js` and no `provideZoneChangeDetection()`. Change detection is driven by
signal updates, template event listeners, `input()` changes and the `async` pipe, so **any state a template
reads must live in a `signal()`/`computed()`** — a plain field that you mutate from a timer or
a DOM listener will *not* re-render. Listeners that only write CSS variables / classes straight
to the DOM (`SpotlightDirective`, `RevealDirective`, `CountUpDirective`) deliberately use
`addEventListener` / `IntersectionObserver` so they don't schedule change detection.

Dependencies are injected with field-level `inject()` (`private readonly router = inject(Router)`)
— the recommended style; constructors are only used for setup work like `afterNextRender(...)`.

## Edit your content

Everything on the page is data-driven from **one file**:

`src/app/core/data/portfolio.data.ts`

| What | Where |
|---|---|
| Name, links (GitHub / LinkedIn / Resume / npm) | `PROFILE` |
| Timeline — companies, each with one or more roles | `TIMELINE` → `roles[]`, LinkedIn-style |
| Serotask preview tiles (category + tool count) | `SERO_TILES`, `SERO_SINCE` |
| Skills groups + "Currently learning" | `SKILL_GROUPS`, `LEARNING` |
| Serotask card (featured Work project) | `SEROTASK_PROJECT` |
| npm packages (version, description, tags, icon) | `LIBRARIES` — `@serotask/angular-loader`, `@serotask/angular-toaster`, `@serotask/ngx-qr` |
| Client & product projects | `PROJECTS` — dates same `'YYYY-MM'` format |
| About stats | `ABOUT_STATS` |

### Timeline (`TIMELINE`)

Each entry is a company (or a personal project) with one or more roles, newest first:

```ts
{
  org: 'Redmil Business Mall',
  kind: 'Company',
  logo: 'assets/images/redmil-logo.png',
  tile: true,            // true = logo sits in a small white tile (for logos with a light background)
  roles: [
    { title: 'Software Engineer', from: '2024-05', to: '2025-11', promoted: true, points: ['…', '…'] },
    { title: 'Angular Developer', from: '2022-04', to: '2024-04', points: ['…'] },
  ],
}
```

- Dates are `'YYYY-MM'`; leave `to` out for "Present" — its duration keeps counting up to today.
- The company's own total period/duration (shown next to the logo) is calculated automatically from its roles — earliest `from`, and the latest `to` unless a role is still running.
- A role without `roles` (just `from`/`to`/`role`/`text`) renders as a single simple entry — used for personal projects like the commented-out SeroTask example in the file.

Durations ("3 Years 5 Months") and periods ("Apr 2022 – Aug 2025") are calculated automatically
from the dates by `DurationPipe` / `PeriodPipe` — entries without `to` keep counting up to today.

## Rebranding note: KudoEngineer → Serotask

The personal project is now shown as **Serotask** everywhere (Work card, Timeline,
About badge, hero bio, favicon, meta tags) — `src/assets/images/serotask-logo.png`
is a simple placeholder "S" mark; drop in the real logo under that filename (and
`serotask-logo.svg` for the favicon) once you have one.

**npm packages** are published under the `@serotask` scope
(`https://www.npmjs.com/~serotask`): `angular-loader` 1.0.0, `angular-toaster` 1.0.0 and
`ngx-qr` 0.0.2. `NPM_SCOPE` / `PROFILE.links.npm` point there, and every "npm i" command
and npm link on the page is built from `NPM_SCOPE` + the package `name` in `LIBRARIES`.

## 60-second guided tour (for recruiters / HR)

`src/app/core/services/tour.ts` — one click (hero button "60-sec tour", the blue ▶ in the dock, the one-time hint next to it, or telling Ask "take a tour")
scrolls through the whole page by itself: a spotlight marks each section (hero → experience → skills → work → npm packages → about → contact) while a short
caption is typed out. Every caption is built from `portfolio.data.ts` (`buildSteps()`), so it cannot say anything the page doesn't. Total autoplay ≈ 58 s.
It ends with a **shortlist summary** (`buildSummary()`: role, years, current job, what he built, next goal, absolute LinkedIn/GitHub/resume links) with
"Copy summary", LinkedIn, Resume and "Match a job" buttons — something a recruiter can paste straight into a message to the hiring manager.

Controls: ‹ ❚❚ › ✕, ← → Space Esc, the dots. It pauses by itself while the mouse rests on the card or when the visitor scrolls, and with
`prefers-reduced-motion` nothing moves on its own (text appears at once, play is off). If the cursor intro is still building the page, the tour finishes it
first (`SKIP_NOW_EVENT` in `goal-intro.ts`). Start it from code with `document.dispatchEvent(new Event(TOUR_EVENT))`.

## Welcome once per tab (repeat visitors)

The welcome (typing, "Are you sure…?", name) is shown once per browser tab: after "Yes, show me" a flag (`sr-welcome` in `sessionStorage`) is set,
and a reload in the same tab goes straight to the page (the inline script in `index.html` skips the gate). Closing the tab forgets it.
`?intro=on` shows the welcome again, `?intro=off` skips it, and the dock's "Replay welcome" button (or telling Ask "replay the intro") clears the flag.

## Share preview (WhatsApp / LinkedIn)

`src/assets/images/og-image.jpg` (1200×630, ~84 KB). The page tags (`index.html`, `SeoService`) point to it and include an alt text. Social apps cache
previews hard: after deploying, refresh LinkedIn with its *Post Inspector* ("inspect" the URL) and send the link in a fresh WhatsApp chat to see the new card.

## Ask Satendra — optional AI mode

Off by default (the assistant is fully offline). To turn on real LLM answers, deploy `server/ask-worker.mjs` (steps in `server/README.md`) and put its URL in
`src/app/core/config/ask.config.ts`. The chat panel then says "AI answers · your question is sent to a server", tags those answers "AI answer",
and falls back to the offline engine if the worker is slow, down or rate-limited. Commands (dark mode, x-ray, match a job, replay) always stay offline.

## Dev dock: X-ray + Match a job

A small dock (bottom-right, appears after the splash): the 60-second tour, two tools, and a "Replay welcome" button. Both are plain DOM classes, so they can also be opened by the
Ask assistant ("show me the x-ray", "match a job").

- **X-ray** (`core/services/xray.ts`): outlines every Angular component on the page with its selector; hovering explains it (class by naming
  convention, the `portfolio.data.ts` constants it reads, change detection, size, DOM nodes), click pins the card, Esc exits. A bar shows live facts
  read from the browser (Angular version, DOM nodes, requests, transferred KB, LCP). The component → data map is the `DATA` constant at the top of
  `xray.ts` — update it when a component starts reading a different constant.
- **Match a job** (`core/services/jd-match.ts` + `jd-panel.ts`): a recruiter pastes a job description and gets a skill-match report (score, matched /
  learning / not-listed technologies, years asked vs. experience, most relevant projects, "Copy summary"). It is a plain keyword match computed in the
  browser from the portfolio's own data (SKILL_GROUPS, project tags/texts, LEARNING) — not an AI model, not a hiring decision, nothing is sent anywhere.
  Add technologies it should recognise to the `TECH` list in `jd-match.ts`.

## Welcome flow: name popup + flying name

After "Yes, show me" a second popup asks "What should I call you?" (optional — Skip works). The name is only held in memory
and is never stored or sent anywhere. `src/app/core/services/visitor-flyer.ts` then flies it across the screen as a chip with a
small paper plane (wavy path, dotted trail). Hover (or tap / keyboard focus) freezes it and shows "We are happy that you viewed our
portfolio."; after ~18 s it lands bottom-centre, where hover still works. "Dismiss" in the bubble sends it away.
Names are always inserted as text (never HTML). Change the message in `MESSAGE` at the top of that file.

## Ask Satendra (floating assistant)

`src/app/shared/components/ask/ask.component.ts` + `src/app/core/services/ask-engine.ts`.
A small chat panel (button bottom-left, or press `/` / `Ctrl+K`) that answers questions about the portfolio
and streams the reply like a chat. It has **no server and no API key**: `ask-engine.ts` builds every answer from
`portfolio.data.ts` (experience, skills, projects, npm packages, goal, contact), so answers can never drift from
what the page shows. Unknown questions get an honest "I can't answer that" plus contact links. To make it
smarter later, replace `answer()` with a call to an LLM endpoint — the component only needs `{ text, links, follow }`.
The button appears once the opening splash has slid away.

Extras: answers carry "Go to …" buttons that scroll to the right section (and "take me to his projects" does it
automatically), commands like "dark mode" / "light mode" switch the theme (via `ThemeService.set`), small typos
are tolerated ("expirence", "pakages"), a Stop button shows the full answer at once, and ArrowUp recalls the previous question.

## SEO

`core/services/seo.service.ts` keeps the tab title, meta description, canonical
link, Open Graph / Twitter tags and one JSON-LD block in sync with whatever
route is active — called from each page's constructor (`HomeComponent`). The
`Person` schema for the home page stays static in `index.html`.

**Important caveat:** this is a client-rendered (CSR) Angular app, not
server-rendered. Googlebot executes JavaScript and will see the per-route
tags `SeoService` sets. Most social-media link-unfurlers (Slack, X/Twitter,
iMessage, WhatsApp) do **not** run JavaScript — they only ever read
`index.html`'s static `<head>`, so a shared link always shows the site's default
title/description/image.

- `src/robots.txt` / `src/sitemap.xml` — copied to the site root by the
  `assets` entries in `angular.json`. `sitemap.xml` is hand-written; add a
  `<url>` block for every new page (and update `<lastmod>` on edits) — nothing generates it automatically yet.
- `src/assets/images/og-image.jpg` (1200×630, ~84 KB so WhatsApp/LinkedIn previews load reliably) — default share image, used by
  the home page.
- `SITE_URL` in `portfolio.data.ts` feeds every canonical URL, `og:url` and
  sitemap entry — keep it pointed at wherever the site is actually deployed.

## Images

| File | Used for |
|---|---|
| `src/assets/images/satendra.webp` | Hero + About portrait (already a transparent cutout) |
| `src/assets/images/contact-photo.webp` | Contact section portrait |
| `src/assets/images/serotask-logo.png` / `.svg` | Timeline, Work card, libraries header, About badge, favicon (placeholder "S" mark — swap in the real logo under this filename) |
| `src/assets/images/vastika-logo.png` | Timeline |
| `src/assets/images/redmil-logo.png` | Timeline |
| `src/assets/images/og-image.jpg` | Social-share preview images — see SEO section above |
| `src/assets/resume.pdf` | Add this — the Contact "Resume" button points here |

## How it works

- **Theme**: `ThemeService` — a signal, persisted to `localStorage`, applied as `<html data-theme="light|dark">`.
  No saved choice = follows the OS setting. `src/index.html` has a tiny inline script that applies the saved
  choice before first paint (no flash).
- **Reveal-on-scroll**: `RevealDirective` (`appReveal`, optional delay in ms) — adds the `rv`/`on` classes;
  styling lives in `styles/_base.scss`.
- **Card spotlight**: one `SpotlightDirective` on `<main>` (event delegation) drives the mouse-follow glow on `.card`.
- **Count-up**: `CountUpDirective` (`appCountUp`) animates a number once it scrolls into view.
- **Libraries slider**: `LibrariesComponent` — native scroll-snap track, arrow buttons, keyboard, mouse-drag
  (touch swipes natively), a live "x–y of 9" counter + progress bar. Package-manager switch (npm/pnpm/yarn) is
  shared app-wide via `PackageManagerService`. Copying uses the Clipboard API with an `execCommand` fallback.
- **Styles**: `styles/styles.scss` `@use`s ordered partials in `styles/_*.scss` (tokens → base → nav → hero →
  each section → responsive overrides last).

## Accessibility & performance

- `prefers-reduced-motion` disables animations and count-ups.
- Marquee, hero role-cycling and card motifs are `aria-hidden`; real content stays in plain text/links.
- Mobile gets a slide-out menu; the libraries slider becomes single-card with native touch swipe.
