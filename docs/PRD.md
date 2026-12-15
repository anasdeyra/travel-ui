# PRD: travel-ui

> A lightweight, source-owned travel-tech React component library that is easy to integrate into existing projects, fully customizable, and built around travel-specific UI requirements.

- **Status:** Draft v2 (2026-12-09)
- **Related:** [CONTEXT.md](../CONTEXT.md) (glossary), [CONTRIBUTING.md](../CONTRIBUTING.md) (research-driven workflow), [docs/adr/](./adr/)

## 1. Problem

Every travel product re-implements the same UI: prices, flight times, durations, airport codes, segments, offers and booking flows. Each team re-learns the same travel-specific bugs:

- Money formatted by hand: wrong decimals for JPY or KWD, floating-point rounding, mixed currencies summed together.
- Flight times converted to the viewer's time zone instead of shown in airport-local time, and missing "+1" markers on overnight arrivals.
- Multi-segment, open-jaw and codeshare itineraries that break layouts built for a single flight.
- Sold-out, expired and repriced offers that have no designed state, so each app invents one.
- Right-to-left (RTL) locales and long translated strings that overflow.

Existing general-purpose design systems (MUI, Chakra, Radix, shadcn/ui) solve buttons and dialogs, not these states. Travel vendors ship widgets that are heavy, iframe-based or tied to their own API.

Conventional npm component libraries introduce another limitation: consumers depend on the library's implementation and public API. Even when components expose extensive props and styling options, consumers cannot freely change their internal behavior without forking the library or working around its abstractions.

Travel products frequently have provider-specific business rules, branding requirements and unusual itinerary layouts. Teams need ownership of their UI implementation, not just permission to customize its appearance.

## 2. Goals

1. **Correct by default.** Apps never format money, dates or durations themselves. Shared utilities and component implementations own those rules.
2. **No friction to adopt.** Components can be installed directly into an existing project through a simple installation workflow. Works next to any existing stack (Tailwind or not, Next.js or Vite, React 18 or 19).
3. **Lightweight.** No unnecessary runtime dependencies. React is a peer dependency; shared utilities are modular and tree-shakeable. Components include only the code they need.
4. **Fully customizable.** When a component is installed, its complete source code is added to the consumer's repository. Developers own the implementation and can modify, extend, compose or replace it without being constrained by the library's API or internal abstractions.
5. **Provider-agnostic.** Components consume a normalized data model. No branches for a specific provider (Amadeus, Sabre, Duffel, a hotel bed bank).
6. **Proven in Storybook.** Every deliverable ships as a tested hypothesis (see [CONTRIBUTING.md](../CONTRIBUTING.md)).

## 3. Non-goals (v1)

- Calling travel APIs, or shipping provider adapters (Amadeus/NDC → normalized model). Consumers map data; adapters may come later as separate packages.
- Generic UI primitives (button, modal, select). Consumers keep their own; our components accept `className` and render semantic HTML.
- Booking-flow state management, carts with server sync, payments.
- A theming engine. Theming is CSS custom properties, nothing more.
- React Native, Vue or web components.
- Restricting consumer-side component customization. Consumers own their installed component source and are free to modify its implementation independently of future library releases.
- Automatically synchronizing upstream component changes into consumer projects. Consumers control when and how they adopt updates to locally installed source code.

## 4. Users

| User | Needs |
|------|-------|
| Frontend engineer at an OTA, TMC or airline | Install a component into an existing app in minutes; own its source code; no config, no style clashes. |
| Designer on the same team | Predictable, documented states for every travel edge case; tokens they can override. |
| End traveler | Correct times, prices and availability; accessible and readable in their locale and direction. |

## 5. Success metrics

| Metric | Target |
|--------|--------|
| Time from project setup to first installed and rendered component | < 5 minutes, no unnecessary config file changes |
| Component source available in consumer repository after installation | 100% |
| Components independently modifiable after installation | 100% |
| Mandatory runtime dependencies for component rendering | React only |
| Optional shared utility dependencies | Modular and tree-shakeable |
| Size budgets per catalogue entry and for the full library | Per entry from Sprint 1 (C1 to C4), full library in Sprint 3 |
| Accessibility violations in Storybook tests | 0 |
| Large-list render (200 offers) | No interaction > 100 ms on a mid-range laptop |
| Hypotheses with a recorded Accepted/Rejected conclusion | 100% of shipped components |
| Components with documented installation and customization instructions | 100% |

## 6. Decisions and options weighed

Each decision below weighs the options against the product constraints: **lightweight, no friction and consumer ownership**. Decisions that are hard to reverse have an ADR.

### 6.1 Distribution: npm package vs source registry

**Chosen: Hybrid distribution (source registry + npm packages).**

The library separates component implementation from shared functionality.

Components are distributed as source code and installed directly into the consumer's repository. Shared utilities, types and installation tooling are distributed through npm.

| Option | Lightweight | No friction | Customization | Verdict |
|--------|-------------|-------------|---------------|---------|
| Conventional npm component package | Good (tree-shaking) | Best: install and import | Limited to public APIs and exposed extension points | Rejected |
| Copy-paste registry (shadcn style) | Best | Medium: CLI and source installation | Full ownership | Good, but shared functionality becomes harder to maintain |
| Hybrid (chosen) | Good | Good: CLI installation and npm tooling | Full ownership | Chosen |

#### Responsibilities

**Source registry:**
- Stores component source files and their installation metadata.
- Defines component dependencies and installation instructions.
- Installs complete component implementations into the consumer's project.
- Supports installing individual components and their required dependencies.
- Allows consumers to choose their installation directory.
- Provides a mechanism for inspecting upstream changes before updating locally installed components.

**npm packages:**
- Provide shared utilities for money, date/time and duration formatting.
- Provide normalized data types and shared contracts.
- Provide the component installation CLI and registry tooling.
- Keep shared functionality modular and tree-shakeable.
- Avoid coupling consumers to the component implementations.

#### Ownership and updates

Once installed, component source code belongs to the consumer.

- Consumers can modify markup, styles, behavior and composition.
- Future registry updates never silently overwrite consumer modifications.
- Shared npm utility updates can reach consumers through normal dependency upgrades.
- Component updates are adopted explicitly through the installation/update workflow.
- Consumers can continue using their customized components independently of future library releases.

This separation preserves the central value of the library: reusable travel-specific correctness without restricting implementation ownership.

### 6.2 Module format: ESM-only vs dual ESM/CJS

**Chosen: ESM-only.**

Every current bundler and Node ≥ 20.19 (`require(esm)`) loads ESM. Dual builds cause the dual-package hazard (two copies of React context).

`sideEffects` is `false` in `@travel-ui/core`, so bundlers drop unused helpers. Installed component source has no side effects beyond its own CSS import.

### 6.3 Styling (ADR [0001](./adr/0001-plain-css-with-custom-properties.md))

CSS distribution is amended by [ADR 0004](./adr/0004-package-and-registry-layout.md): each component's CSS is copied with the component, and `tokens.css` is copied once. There is no prebuilt stylesheet.

| Option | Lightweight | No friction | Verdict |
|--------|-------------|-------------|---------|
| **Plain CSS + custom properties (chosen)** | Zero runtime | One CSS file per component, imported by it; works with any stack | Chosen |
| Tailwind classes | Zero runtime | Consumer must configure Tailwind to scan our files; clashes with their config; impossible for non-Tailwind apps | Rejected |
| CSS-in-JS (Emotion, styled-components) | Runtime cost | SSR/RSC setup, extra peer deps | Rejected |
| Headless (unstyled) | Lightest | Every adopter writes all CSS | Rejected for v1; states would still be re-invented per app |
| CSS Modules | Zero runtime | Consumer bundler must handle CSS Modules; hashed class names hurt overrides | Rejected; plain prefixed classes are easier to override |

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

The repository root is the lab: Storybook plus the component source. Its `npm run build` (Vite library mode + vite-plugin-dts) is not published. It exists to type-check the whole library and to measure size budgets.

| Option | Verdict |
|--------|---------|
| **Vite library mode + vite-plugin-dts (chosen)** | Same Vite config Storybook uses; gives the bundle that size budgets measure. |
| tsup | Good `.d.ts`, weak CSS handling. |
| `tsc` only | Perfect tree-shaking, but CSS needs a copy script. |

### 6.6 Workbench, tests and CI

| Need | Choice | Why |
|------|--------|-----|
| Workbench and docs | Storybook 11 (`@storybook/react-vite`) + autodocs + MDX | The lab in the research-driven workflow; MDX holds problem, hypothesis and conclusion. |
| Interaction tests | `play` functions run by `@storybook/addon-vitest` (Vitest browser mode, Playwright Chromium) | Same stories are docs and tests. |
| Accessibility | `@storybook/addon-a11y` with `a11y.test: 'error'` | Any axe violation fails the test run. |
| Visual regression | Chromatic | Built by the Storybook team; diffs reviewed and approved in a UI. Free tier is 5,000 snapshots per month. |
| Network mocks | MSW (added with the first story that fetches) | Stories never call real services. |
| Type safety | TypeScript strict; fixtures typed with component types | A data-model change must break fixtures at compile time. |

### 6.7 React compatibility

- Peer range `^18 || ^19`.
- Non-interactive components are pure render functions with no hooks where possible, so they work as React Server Components. Interactive ones carry `"use client"`.
- Every component forwards `className` and native HTML attributes to its root element.

### 6.8 Localization

- Every component with built-in text or formatted values takes an optional `locale` prop (BCP 47). The default is `'en'`, so output is deterministic on the server and in the browser. There is no provider, no context and no browser default; consumers pass `locale` explicitly.
- No i18n library. User-visible fixed strings ("Sold out", "Non-stop") come from an overridable `messages` prop, with English defaults.
- Plurals go through `Intl.PluralRules` (`formatPlural` in `@travel-ui/core`), never string concatenation.
- RTL is supported through logical CSS properties and `dir` inheritance. Every component has an `RTL` story.

## 7. Scope and roadmap

v1 is air only: fourteen large components, listed with their requirements in [SRD §3](./SRD.md). They are built simplest first. Stays, maps, payment forms, loyalty, car and rail are out of scope for v1.

### 7.1 Build order

| Tier | Components (SRD ID) |
|------|---------------------|
| 1. Display only | PriceBreakdown (C1), OfferStateBanner (C2), FlightOfferCard (C3), ItineraryTimeline (C4) |
| 2. Static grids and drawers | FareBrandCompare (C5), BookingConfirmation (C6), FareRulesDrawer (C7) |
| 3. Interaction state | FilterSortPanel (C8), PriceCalendar (C9), TravelerForm (C10) |
| 4. Composites and hard widgets | FlightSearchBar (C11), CheckoutShell (C12), ManageTrip (C13), SeatMap (C14) |

### 7.2 Sprints 1-3 (tiers 1-3)

Every component follows [CONTRIBUTING.md](../CONTRIBUTING.md): hypothesis, Storybook stories, typed fixtures, CI gate, then a recorded Accepted or Rejected conclusion.

| Sprint | Scope | Exit |
|--------|-------|------|
| 1. Display core | C1, C2, C3, C4. Set size budgets for these four. | A results list renders from fixtures with no extra code. |
| 2. Selection and rules | [ADR 0011](./adr/0011-penalty-rule.md) first (week 1), then C5, C6, C7, C8. FilterSortPanel goes last in the sprint because it carries the most risk. | The offer, fare comparison and rules path works end to end. |
| 3. Input and hardening | C9, C10. Then a full-library size budget, one RTL pass, one compact Density pass, and a green CI gate on all ten. | All ten have a recorded conclusion. Tier 4 is re-estimated from real build times. |

Sprints 4 and later (tier 4) are planned after Sprint 3.

### 7.3 Sprint risks

- **ADR 0011 slips.** FareRulesDrawer moves to Sprint 3 and the Sprint 3 hardening shrinks.
- **FilterSortPanel misses 100 ms at 200 offers.** List virtualization becomes a new decision and takes over part of Sprint 3.
- **PriceCalendar accessibility.** Date grids are easy to get wrong. Reserve time for screen-reader testing (SRD FR-A4).

## 8. Risks

| Risk | Mitigation |
|------|------------|
| Normalized data model does not fit some provider | Hypothesis is rejected and the limit recorded (workflow step 7), not hidden behind a provider branch. |
| `Intl.DurationFormat` or Temporal not in all target browsers | Small internal fallback for durations; no zone arithmetic needed because times are place-local. |
| Chromatic free tier exceeded as stories grow | Run Chromatic only on changed stories (TurboSnap); fall back to Playwright screenshots if cost matters. |
| Consumer CSS resets clash with components | Cascade layer + prefixed classes; a story renders each component under a hostile global reset. |
| Bundle grows past budget | CI size budgets, set per catalogue entry. |

## 9. Open questions

1. Browser support target: decided, see [SRD](./SRD.md) NFR-4 (last two versions of Chrome, Edge, Firefox and Safari, with graceful fallbacks).
2. Should provider adapters (e.g. Amadeus NDC → normalized model) live in this repo as separate packages later? Still open.
3. Package name and npm scope for publishing: open. `@travel-ui/core` and `@travel-ui/cli` are working names; decide before publishing (see [ADR 0004](./adr/0004-package-and-registry-layout.md)).
4. License: MIT.
