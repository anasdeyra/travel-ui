# PRD: travel-ui

> A travel-tech React component library that is lightweight and easy to drop into an existing project with no friction.

- **Status:** Draft v1 (2026-12-09)
- **Related:** [CONTEXT.md](../CONTEXT.md) (glossary), [CONTRIBUTING.md](../CONTRIBUTING.md) (research-driven workflow), [docs/adr/](./adr/), [docs/COMPONENTS.md](./COMPONENTS.md) (inventory)

## 1. Problem

Every travel product re-implements the same UI: prices, flight times, durations, airport codes, segments and offer cards. Each team re-learns the same travel-specific bugs:

- Money formatted by hand: wrong decimals for JPY or KWD, floating-point rounding, mixed currencies summed together.
- Flight times converted to the viewer's time zone instead of shown in airport-local time, and missing "+1" markers on overnight arrivals.
- Multi-segment, open-jaw and codeshare itineraries that break layouts built for a single flight.
- Sold-out, expired and repriced offers that have no designed state, so each app invents one.
- Right-to-left (RTL) locales and long translated strings that overflow.

Existing general-purpose design systems (MUI, Chakra, Radix, shadcn/ui) solve buttons and dialogs, not these states. Travel vendors ship widgets that are heavy, iframe-based or tied to their own API.

## 2. Goals

1. **Correct by default.** Apps never format money, dates or durations themselves. The atoms own those rules.
2. **No friction to adopt.** One `npm install`, one CSS import, works next to any existing stack (Tailwind or not, Next.js or Vite, React 18 or 19).
3. **Lightweight.** Zero runtime dependencies besides React. Small per-component cost, fully tree-shakeable.
3. **Fully customizable.** When installing components its full source-code lives in user's repo so it can be molded exactly to the user's needs.
4. **Provider-agnostic.** Components consume a normalized data model. No branches for a specific provider (Amadeus, Sabre, Duffel, a hotel bed bank).
5. **Proven in Storybook.** Every component ships as a tested hypothesis (see [CONTRIBUTING.md](../CONTRIBUTING.md)).

## 3. Non-goals (v1)

- Calling travel APIs, or shipping provider adapters (Amadeus/NDC → normalized model). Consumers map data; adapters may come later as separate packages.
- Generic UI primitives (button, modal, select). Consumers keep their own; our components accept `className` and render semantic HTML.
- Booking-flow state management, carts with server sync, payments.
- A theming engine. Theming is CSS custom properties, nothing more.
- React Native, Vue or web components.

## 4. Users

| User | Needs |
|------|-------|
| Frontend engineer at an OTA, TMC or airline | Drop a `<Price>` or `<Segment>` into an existing app in minutes; no config, no style clashes. |
| Designer on the same team | Predictable, documented states for every travel edge case; tokens they can override. |
| End traveler | Correct times, prices and availability; accessible and readable in their locale and direction. |

## 5. Success metrics

| Metric | Target |
|--------|--------|
| Time from `npm install` to first rendered component in an existing app | < 5 minutes, no config file changes |
| Runtime dependencies | 0 (React is a peer) |
| Size of one atom imported alone (min + gzip, JS) | < 2 kB |
| Full library JS (min + gzip) at v1 | < 30 kB |
| Accessibility violations in Storybook tests | 0 |
| Large-list render (`ResultsList`, 200 offers) | No interaction > 100 ms on a mid-range laptop |
| Hypotheses with a recorded Accepted/Rejected conclusion | 100% of shipped components |

## 6. Decisions and options weighed

Each decision below weighs the options against the two product constraints: **lightweight** and **no friction**. Decisions that are hard to reverse have an ADR.

### 6.1 Distribution: npm package vs copy-paste registry

| Option | Lightweight | No friction | Notes |
|--------|-------------|-------------|-------|
| **npm package (chosen)** | Good (tree-shaking) | Best: install and import | Bug fixes in atoms reach every consumer through upgrades. This is the core value for money and time rules. |
| Copy-paste registry (shadcn style) | Best | Medium: CLI, then you own the code | Fixes to money/time logic never propagate. Defeats goal 1. |
| Both | — | — | Double maintenance. Revisit after v1. |

### 6.2 Module format: ESM-only vs dual ESM/CJS

**Chosen: ESM-only.** Every current bundler and Node ≥ 20.19 (`require(esm)`) loads ESM. Dual builds cause the dual-package hazard (two copies of React context). `sideEffects` is limited to CSS so bundlers drop unused components.

### 6.3 Styling (ADR [0001](./adr/0001-plain-css-with-custom-properties.md))

| Option | Lightweight | No friction | Verdict |
|--------|-------------|-------------|---------|
| **Plain CSS + custom properties (chosen)** | Zero runtime | One import; works with any stack | Chosen |
| Tailwind classes | Zero runtime | Consumer must configure Tailwind to scan our package; clashes with their config; impossible for non-Tailwind apps | Rejected |
| CSS-in-JS (Emotion, styled-components) | Runtime cost | SSR/RSC setup, extra peer deps | Rejected |
| Headless (unstyled) | Lightest | Every adopter writes all CSS | Rejected for v1; states would still be re-invented per app |
| CSS Modules | Zero runtime | Consumer bundler must handle CSS Modules from `node_modules` | Rejected; we prebuild to plain CSS anyway |

Rules that make plain CSS frictionless:

- All rules live in `@layer travel-ui`, so any un-layered consumer style wins without specificity fights.
- Class names are prefixed `tui-`. No global element selectors, no CSS reset.
- Colors, spacing, radii and fonts are `--tui-*` custom properties with fallbacks. Fonts inherit from the host app by default.
- Logical properties only (`margin-inline-start`, not `margin-left`) so RTL works without a separate stylesheet.

### 6.4 Dates, time zones and money (ADR [0002](./adr/0002-native-intl-no-date-or-money-library.md))

| Option | Size | Correctness | Verdict |
|--------|------|-------------|---------|
| **Native `Intl` only (chosen)** | 0 kB | Good for display; locale data from the browser | Chosen |
| Temporal polyfill | ~50 kB gz | Best for zone math | Rejected until Temporal ships in all target browsers; revisit then |
| date-fns + date-fns-tz | ~5–15 kB gz used | Good | Rejected: runtime dependency, adds nothing `Intl` lacks for display |
| dinero.js / currency.js | ~3–10 kB | Good for arithmetic | Rejected: we display money, we do not calculate totals |

Data-contract consequences (derived from real provider shapes, which send local times and decimal strings):

- **Money** is `{ amount: string, currency: string }`. `amount` is a decimal string exactly as providers send it (`"1234.50"`), never a JS float. Formatting uses `Intl.NumberFormat`, which accepts decimal strings without precision loss.
- **Times are place-local.** A departure is an ISO 8601 local date-time without offset (`"2026-12-24T23:45:00"`) plus the IANA time zone of the place (`"Asia/Dubai"`). We display the place-local time and never convert it to the viewer's zone.
- **Durations** are ISO 8601 durations (`"PT13H25M"`) or minutes, rendered with `Intl.DurationFormat` where available and a small fallback otherwise.

### 6.5 Build tool

| Option | Verdict |
|--------|---------|
| **Vite library mode + vite-plugin-dts (chosen)** | Same Vite config Storybook uses; bundles CSS into one `travel-ui.css`. |
| tsup | Good `.d.ts`, weak CSS handling. |
| `tsc` only | Perfect tree-shaking, but CSS needs a copy script. |

### 6.6 Workbench, tests and CI

| Need | Choice | Why |
|------|--------|-----|
| Workbench and docs | Storybook 11 (`@storybook/react-vite`) + autodocs + MDX | The lab in the research-driven workflow; MDX holds problem, hypothesis and conclusion. |
| Interaction tests | `play` functions run by `@storybook/addon-vitest` (Vitest browser mode, Playwright Chromium) | Same stories are docs and tests. |
| Accessibility | `@storybook/addon-a11y` with `a11y.test: 'error'` | Any axe violation fails the test run. |
| Visual regression | Chromatic | Built by the Storybook team; diffs reviewed and approved in a UI. Free tier is 5,000 snapshots per month. |
| Network mocks | MSW (added with the first organism that fetches) | Stories never call real services. |
| Type safety | TypeScript strict; fixtures typed with component types | A data-model change must break fixtures at compile time. |

### 6.7 React compatibility

- Peer range `^18 || ^19`.
- Atoms and molecules are pure render functions with no hooks where possible, so they work as React Server Components. Interactive organisms carry `"use client"`.
- Every component forwards `className` and native HTML attributes to its root element.

### 6.8 Localization

- Every component takes an optional `locale` (BCP 47). Default: the nearest `TravelUIProvider` locale, else the browser's.
- No i18n library. User-visible fixed strings ("Sold out", "Non-stop") come from an overridable `labels` object, English by default.
- RTL is supported through logical CSS properties and `dir` inheritance. Every component has an `RTL` story.

## 7. Scope and roadmap

Follows the build order in [CONTRIBUTING.md](../CONTRIBUTING.md): atoms that cause the most bugs first.

| Phase | Components | Exit criterion |
|-------|------------|----------------|
| 0. Foundation | Repo, Storybook, tests, CI, tokens, PRD, ADRs | CI green on an empty library |
| 1. Atoms | `Price`, `DateTime`, `Duration`, `LocationCode` | Hypotheses accepted; published `0.1.0` |
| 2. Molecules | `Segment`, `OfferCard` | Multi-segment, codeshare, overnight and sold-out stories green |
| 3. Organisms | `ResultsList`, `SearchForm` | 200-offer fixture without lag; `play` tests for select and search |
| 4. Complex organisms | `SeatMap`, `OfferComparison` | Hypotheses accepted or rejected with recorded limits |

## 8. Risks

| Risk | Mitigation |
|------|------------|
| Normalized data model does not fit some provider | Hypothesis is rejected and the limit recorded (workflow step 7), not hidden behind a provider branch. |
| `Intl.DurationFormat` or Temporal not in all target browsers | Small internal fallback for durations; no zone arithmetic needed because times are place-local. |
| Chromatic free tier exceeded as stories grow | Run Chromatic only on changed stories (TurboSnap); fall back to Playwright screenshots if cost matters. |
| Consumer CSS resets clash with components | Cascade layer + prefixed classes; a story renders each component under a hostile global reset. |
| Bundle grows past budget | Add `size-limit` to CI once the first atoms exist. |

## 9. Open questions

1. Browser support target: last 2 versions of evergreen browsers, or include older Safari? This decides whether `Intl.DurationFormat` needs a fallback.
2. Should provider adapters (e.g. Amadeus NDC → normalized model) live in this repo as separate packages later?
3. Package name and npm scope for publishing.
4. License (draft: MIT).
