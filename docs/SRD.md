# SRD: travel-ui v1 components and documentation site

> Software requirements for the v1 component set and the public site that shows, documents and distributes each component.

- **Status:** Draft v1 (2026-12-09)
- **Related:** [PRD](./PRD.md) (product scope), [CONTEXT.md](../CONTEXT.md) (glossary), [CONTRIBUTING.md](../CONTRIBUTING.md) (research-driven workflow), [COMPONENTS.md](./COMPONENTS.md) (inventory), [ADRs](./adr/)

## 1. Purpose and scope

The PRD says what travel-ui is and why. This SRD says what v1 must do, in testable terms:

1. **The v1 component set:** 25 travel-specific components, each accessible, localizable and animated by default.
2. **The documentation site:** an intuitive, interactive public site where every component has live demos, copyable code, a copyable AI prompt and complete docs.

Repo layout: npm workspaces (`packages/core`, `packages/cli`) from Sprint 0; components stay in `src/` (ADR 0004).

Out of scope for v1: everything in PRD §3 (non-goals), a translated docs site, and the dedicated docs web app (phase 2, §6.2).

### Requirement keywords

**Must** is mandatory for v1. **Should** is expected unless a documented reason prevents it. **May** is optional. Every requirement has an ID (`FR-` functional, `NFR-` non-functional) so stories, tests and pull requests can cite it.

## 2. Decisions taken for this SRD

| Topic | Decision | Alternatives weighed |
|-------|----------|----------------------|
| Docs host | **Storybook first** as the public portfolio in v1. A dedicated docs app that reuses the same stories follows in phase 2. | Dedicated app now (more control, more build); Storybook only (limited layout and motion control). |
| Motion | **CSS spring easings in the components**, exposed as `--tui-motion-*` tokens. No motion library. See [ADR 0003](./adr/0003-css-spring-motion-tokens.md). | Motion only on the docs site; a JS motion library (breaks the React-only dependency and size budgets). |
| Localisation | **Component strings and RTL in v1.** Components ship English defaults, overridable messages and reference locales. The docs site prose is English only; its demos switch locale and direction live. | Translated docs site; no built-in strings. |
| Copy prompt | **One LLM prompt per component**, plus a library-wide `llms.txt`. | Prompt generated from the live demo state. |
| Accessibility | **WCAG 2.2 level AA** for components and the docs site. | AAA where feasible. |
| Theme | **Light and dark** through tokens. Still no theming engine (PRD §3). | Light only. |
| Carrier logos | **Bundled SVG files downloaded once from Soaring Symbols** and committed to the repo. `CarrierLogo` installs the files it needs through the registry. Text fallback when a carrier has no file. | Consumer-provided URL resolver; text fallback only. |
| Hosting | **GitHub Pages**, deployed by CI from `main`. Chromatic stays for visual review. | Vercel, Chromatic-hosted Storybook. |

## 3. v1 component set

v1 targets 25 components. All are travel-specific; generic primitives (button, modal, select, bottom sheet, standalone skeleton) stay out of scope (PRD §3). Loading placeholders are a state of the components that wait on data, not a component (FR-C7, [ADR 0009](./adr/0009-search-and-filter-organisms.md)). Build order follows CONTRIBUTING.md: the atoms that cause the most bugs first, complex organisms last.

### 3.1 Atoms (9)

| # | Component | Removes this problem |
|---|-----------|----------------------|
| 1 | `Price` | Hand-formatted Money: wrong decimals, float rounding, missing currency, promo and expired states. |
| 2 | `DateTime` | Place-local time converted to the viewer's zone; missing Day offset marker. |
| 3 | `Duration` | Inconsistent "2h 05m" vs "125 min" formats; durations longer than 24 hours. |
| 4 | `LocationCode` | IATA code with no accessible name, city or airport fallback. |
| 5 | `CarrierLogo` | Broken or missing logos; operating vs marketing carrier on a Codeshare. |
| 6 | `Rating` | Stars, scores and review counts rendered differently on every page; no accessible value. |
| 7 | `AvailabilityBadge` | Sold out, limited availability ("3 left") and on-request states with no shared design. |
| 8 | `BaggageAllowance` | Carry-on and checked bag rules shown as raw provider text. |
| 9 | `StopsIndicator` | "Nonstop", "1 stop", "2+ stops" and overnight-connection warnings formatted per app. |

### 3.2 Molecules (8)

| # | Component | Composes | Removes this problem |
|---|-----------|----------|----------------------|
| 10 | `Segment` | `DateTime`, `LocationCode`, `CarrierLogo`, `Duration` | One flight rendered differently in results, checkout and confirmation. |
| 11 | `LegSummary` | `Segment`, `ConnectionInfo`, `StopsIndicator`, `Duration`, `DateTime`, `LocationCode`, `CarrierLogo` | Multi-segment Legs that break single-flight layouts. |
| 12 | `ConnectionInfo` | `Duration`, `LocationCode` | Connection time, airport change and self-transfer warnings left out. |
| 13 | `PriceBreakdown` | `Price` | Base fare, taxes, fees and per-Traveler-type totals summed by hand. |
| 14 | `OfferCard` | `LegSummary`, `Price`, `AvailabilityBadge`, `BaggageAllowance` | Expired, repriced and sold-out Offers with no designed state. |
| 15 | `TravelerRow` | — | Mixed Traveler types, long names and missing optional data. |
| 16 | `RoomOption` | `Price`, `AvailabilityBadge`, `Rating` | Hotel room and rate plans with cancellation and board rules. |
| 17 | `RatingSummary` | `Rating` | Score, review count, rating bars and the link to third-party reviews rebuilt per page. |

OfferCard and RoomOption read the Offer state, reprice direction and Open-jaw from `@travel-ui/core` (`offerState`, `repriceDirection`, `isOpenJaw`), never from a rule of their own. RoomOption prints its free-cancellation deadline with core `formatPlaceLocalTime` inside one message, so it does not compose `DateTime`. See [ADR 0008](./adr/0008-commerce-molecules.md).

### 3.3 Organisms (8)

| # | Component | Removes this problem |
|---|-----------|----------------------|
| 18 | `Autosuggest` | Airport, city and property typeahead with no combobox keyboard model, no announced result count and no handling of slow or empty suggestions. |
| 19 | `DateRangePicker` | Departure and return (or check-in and check-out) selection that breaks in RTL, other calendars and long ranges. |
| 20 | `PassengerStepper` | Traveler and room counts (adults, children with ages, infants, rooms) with no limits or accessible value. |
| 21 | `FilterChips` | Result filters (stops, airlines, price, amenities) with no selected state, no count and no announced result change. |
| 22 | `ResultsList` | Large lists of Offers that lag, lose focus on sort, or announce nothing to screen readers. |
| 23 | `SearchForm` | Origin and destination, dates, Traveler counts and round-trip or Open-jaw input rebuilt per app. Composes `Autosuggest`, `DateRangePicker` and `PassengerStepper`. |
| 24 | `Itinerary` | Full trip view (Legs, Connections, Travelers) for checkout and confirmation pages. |
| 25 | `OfferComparison` | Comparing up to 3 Offers side by side, including Fare brand differences. |

**Deferred to v1.1:** `SeatMap`. Its hypothesis (any layout, no provider-specific branches) is the hardest to prove and must not block v1.

### 3.4 Requirements for every component

- **FR-C1** Each component must meet the CONTRIBUTING.md definition of done: problem, hypothesis, one story per data condition, typed fixtures, CI gate, recorded conclusion.
- **FR-C2** Each component must accept `className` and render semantic HTML.
- **FR-C3** Each component must consume the Normalized data model only. No provider-specific branches.
- **FR-C4** Each component must be installable on its own through the registry, pulling in only the components and utilities it composes.
- **FR-C5** Each component must render correctly in light and dark color schemes, in LTR and RTL, and with reduced motion.
- **FR-C6** Interactive components must expose their state (selected, expanded, disabled, loading) both visually and through ARIA.
- **FR-C7** A component that renders data it may wait for (`OfferCard`, `RoomOption`, `RatingSummary`, `Autosuggest`, `ResultsList`, `Itinerary`, `OfferComparison`) must have a loading state: a placeholder with the same layout as the loaded component (no layout shift), `aria-busy="true"`, and no motion under reduced motion. It is a state of the component, not a separate component.

## 4. Visual design and motion

### 4.1 Default look

The default look is clean and editorial, in the spirit of Apple and Tailwind UI: generous whitespace, Apple neutrals with one blue accent, the host app's font with tight display sizes, soft radii with pill controls, and hairline-plus-shadow surfaces ([ADR 0010](./adr/0010-editorial-visual-language.md)).

- **NFR-V1** All design values must come from `--tui-*` tokens in `src/styles/tokens.css` (ADR 0001). No hard-coded colors, radii, spacing or easings in component CSS.
- **NFR-V2** Tokens must resolve for light and dark through `light-dark()` and `color-scheme`. Consumers switch schemes by setting `color-scheme` on any ancestor.
- **NFR-V3** Token groups for v1: color (surface, text, muted, border, accent, positive, negative, warning), spacing scale, radius scale, elevation, typography (with display sizes and letter-spacing), focus ring, motion.
- **NFR-V5** Density: spacing is airy by default. `[data-tui-density="compact"]` on any ancestor switches the spacing tokens to a compact set. Components must render correctly in both densities without code changes.
- **NFR-V4** Components must stay usable when a consumer overrides only the accent color.

### 4.2 Motion and interaction

Motion follows the Material Design 3 split between **spatial** springs (position, size, shape: may overshoot slightly) and **effects** springs (color, opacity: no overshoot). Motion gives feedback and continuity; it never delays a task.

- **FR-M1** Motion tokens must include at least: `--tui-motion-spatial-fast`, `--tui-motion-spatial-default`, `--tui-motion-spatial-slow`, `--tui-motion-effects-fast`, `--tui-motion-effects-default`, each pairing a duration with a `linear()` spring easing.
- **FR-M2** Interactive surfaces (the Select button of OfferCard and RoomOption, the PriceBreakdown disclosure, list rows, SearchForm controls, the LegSummary flight-details disclosure) must have pressed, hover and focus states with spring feedback, such as a subtle scale on press and an animated state layer.
- **FR-M3** State changes must animate: selection, expand and collapse (Itinerary, PriceBreakdown), price change on repricing, availability change, and list reordering on sort.
- **FR-M4** Under `prefers-reduced-motion: reduce`, spatial motion must be removed. Effects may remain as short crossfades. The same behavior applies under `[data-tui-motion="reduce"]` on any ancestor, the public opt-in for apps that expose their own motion setting.
- **NFR-M1** Motion must use only `transform`, `opacity` and color properties, so it never triggers layout. One exception: a single disclosure (PriceBreakdown, LegSummary details) may animate its block size through `interpolate-size` and `::details-content`; never a list item ([ADR 0010](./adr/0010-editorial-visual-language.md)). Animated lists must keep interactions under 100 ms with 200 Offers (PRD §5).
- **NFR-M2** Motion must not add runtime JavaScript dependencies. Small React hooks for enter and exit or reordering animations are allowed if they stay within the size budgets.

## 5. Accessibility

Target: **WCAG 2.2 level AA** for every component and for the docs site.

- **NFR-A1** Zero axe violations in the Storybook test run (already enforced by `a11y: { test: 'error' }`).
- **NFR-A2** Text contrast must be at least 4.5:1 (3:1 for large text and UI component boundaries) in both light and dark schemes.
- **NFR-A3** Every interactive target must be at least 24 × 24 CSS pixels (WCAG 2.5.8).
- **NFR-A4** Focus must always be visible and not obscured (WCAG 2.4.7, 2.4.11), using the shared focus-ring token.
- **FR-A1** Every organism must document and test its keyboard model in a `play` function. Examples: arrow keys and Home/End within `ResultsList` selection, a date grid in `SearchForm`.
- **FR-A2** Abbreviations and symbols must have accessible names: IATA codes (`CDG` → "Paris Charles de Gaulle"), Day offsets ("+1" → "arrives the next day"), star ratings, stops.
- **FR-A3** Asynchronous changes must be announced through a polite live region: repricing, sold out, results count after filter or sort.
- **FR-A4** Each organism must be checked manually with VoiceOver (Safari) and NVDA (Firefox) before it is marked Accepted. The result is recorded in its `*.mdx` conclusion.
- **FR-A5** Each component page must have an "Accessibility" section: keyboard table, screen reader behavior, and known limits.

## 6. Localisation

### 6.1 Requirements

- **FR-L1** Every component that formats values must accept a `locale` (BCP 47) and use native `Intl` only (ADR 0002).
- **FR-L2** Every component with built-in text must accept a `messages` prop. It holds typed keys with English defaults, so a consumer can override one string without restating the rest.
- **FR-L3** v1 must ship reference message sets for `en`, `fr`, `de`, `ar` and `ja`. They prove long strings (`de`), RTL (`ar`) and CJK (`ja`).
- **FR-L4** Plural-sensitive strings ("1 stop", "2 stops", "3 seats left") must use `Intl.PluralRules`, never string concatenation.
- **FR-L5** Layout must use logical CSS properties only (ADR 0001). Direction-sensitive icons (arrows, "from → to") must mirror in RTL.
- **FR-L6** Each component must have `RTL` and `LongTranslatedStrings` stories.
- **FR-L7** Times must always display in Place-local time, whatever the viewer's locale or time zone (ADR 0002).

### 6.2 Docs site language

The docs site prose is English only in v1. Its live demos switch locale and direction (§7.2, FR-D4).

## 7. Documentation site

### 7.1 Phases

1. **Phase 1 (v1): Storybook as the public portfolio.** The existing Storybook, themed to match the library's default look, with custom doc blocks for the site features below. Deployed to GitHub Pages.
2. **Phase 2 (after v1): dedicated docs app.** A separate site that imports the same `*.stories.tsx` files through Storybook's portable stories (`composeStories`), so every live demo stays a tested story. Storybook remains the internal lab.

Phase 1 must not build anything that phase 2 cannot reuse. Stories, fixtures, prompts and docs content live next to each component, not in the site.

### 7.2 Site-wide requirements

- **FR-D1** A custom Storybook theme (`storybook/theming`) must match the library's default look, in light and dark, with the travel-ui logo.
- **FR-D2** The landing page (`src/Introduction.mdx`) must show the value in one screen: a live animated composition (an `OfferCard` that reprices, a `Segment` with a "+1" arrival), the install command with a copy button, and links to every component.
- **FR-D3** The sidebar must group components by level (atoms, molecules, organisms) and show each one's status (`Accepted`, `In progress`).
- **FR-D4** Global toolbar controls must switch, for every story at once: locale (the FR-L3 reference set), direction (LTR/RTL), color scheme (light/dark) and reduced motion.
- **FR-D5** Search must find components by name and by travel state ("sold out", "open-jaw", "RTL").
- **FR-D6** The site itself must meet WCAG 2.2 AA and work on a 375 px wide screen.
- **FR-D7** CI must build and deploy the site to GitHub Pages on every push to `main`, after the test gate passes.
- **FR-D8** The build must publish `llms.txt` (an index of components with one-line descriptions and links) and `llms-full.txt` (every component prompt concatenated).

### 7.3 Component page requirements

Every component page must contain, in this order:

| ID | Section | Content |
|----|---------|---------|
| FR-P1 | Header | Name, one-line purpose, level, status badge, hypothesis with its Accepted/Rejected result. |
| FR-P2 | Live playground | The `Default` story with controls for every prop. Controls change the demo instantly. |
| FR-P3 | Install | The registry command (`npx @travel-ui/cli add <name>`, working name, see ADR 0004) with a copy button, and the files it adds. |
| FR-P4 | Copy code | Usage source for the current story, updated from the controls, with a copy button. |
| FR-P5 | Copy prompt | A ready prompt for an AI coding agent, with a copy button (§7.4). |
| FR-P6 | States gallery | Every data-condition story (`Expired`, `SoldOut`, `RTL`, ...) rendered live, each with its own copy-code button. |
| FR-P7 | Data contract | The TypeScript types the component consumes, generated from source, with one example fixture. |
| FR-P8 | Accessibility | FR-A5 content. |
| FR-P9 | Localisation | The `messages` keys with English defaults, and which values use `Intl`. |
| FR-P10 | Customization | Which tokens it reads, common source edits (add a field, change layout), and do/don't examples. |
| FR-P11 | Limits | The known limits recorded in the conclusion. |

- **FR-P12** Every copy button must confirm the copy visually (a spring-animated check) and through a live-region announcement ("Code copied").
- **FR-P13** Page content must come from the component's own files (`*.mdx`, stories, types, prompt), so phase 2 can reuse it.

### 7.4 Copy prompt

- **FR-PR1** Each component must have a prompt file next to its source (for example `Price.prompt.md`), so the prompt is versioned and reviewed with the component.
- **FR-PR2** The prompt must give an AI coding agent everything needed to install, use and adapt the component: install command, purpose, data contract, props, travel states to handle, `messages` keys, tokens and customization rules (own the source; never format Money, dates or durations by hand).
- **FR-PR3** The prompt must contain no personal data and no provider-specific instructions.
- **FR-PR4** CI should fail when a component's public props change and its prompt does not mention every prop.

## 8. Non-functional requirements

| ID | Requirement |
|----|-------------|
| NFR-1 | Size budgets from PRD §5 hold with motion and messages included: one atom < 2 kB, one molecule < 5 kB, or < 7.5 kB when it composes another molecule, one organism < 12 kB (ADR 0010) (alone, with the components it composes and `@travel-ui/core` bundled; ADR 0008), full library < 30 kB (JS, min + gzip). Reference message sets other than `en` are separate, opt-in modules. |
| NFR-2 | Components render on the server with no browser-only API calls during render. |
| NFR-3 | The docs site loads its first component page in under 2.5 s Largest Contentful Paint on a mid-range phone on 4G. |
| NFR-4 | Supported browsers: the last two versions of Chrome, Edge, Firefox and Safari, including iOS Safari. Features with less support (`linear()`, `light-dark()`) must fall back gracefully: plain easing and the light scheme. |
| NFR-5 | Fixtures and prompts contain no personal data (CONTRIBUTING.md §5). |

## 9. Acceptance criteria for v1

v1 ships when all of the following are true:

1. All 25 components in §3 are marked Accepted in the inventory, or Rejected with recorded limits.
2. The CI gate is green: interactions, axe, visual regression, 200-Offer list performance.
3. Every component page has the sections FR-P1 to FR-P11.
4. The site is live on GitHub Pages with the FR-D4 toolbar, `llms.txt` and `llms-full.txt`.
5. Size budgets (NFR-1) are met in CI.
6. The registry CLI and the shared npm packages (`@travel-ui/core`, `@travel-ui/cli`; working names, see [ADR 0004](./adr/0004-package-and-registry-layout.md)) are published, and `npx <cli> add <name>` installs a component into a clean Vite project and a clean Next.js project (PRD §5).

## 10. Open questions

1. ~~Registry CLI scope.~~ Decided: see [CLI spec](./CLI.md) and [ADR 0004](./adr/0004-package-and-registry-layout.md).
2. ~~Logo source for `CarrierLogo`.~~ Decided: Soaring Symbols SVGs, bundled, with its disclaimer shown on the component page. Trademark risk recorded in ADR 0005 (Sprint 2).
3. Phase 2 framework (Vite SPA, Astro or Next.js): decide when phase 2 starts.
