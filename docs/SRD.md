# SRD: travel-ui requirements

> Software requirements for travel-ui. The component catalogue is being re-planned, so this document keeps only the cross-cutting requirements that do not depend on it.

- **Status:** Reset (2026-12-12). The v1 catalogue, the documentation-site page template and the acceptance criteria are removed until the new catalogue is decided.
- **Related:** [PRD](./PRD.md) (product scope), [CONTEXT.md](../CONTEXT.md) (glossary), [CONTRIBUTING.md](../CONTRIBUTING.md) (research-driven workflow), [ADRs](./adr/)

## 1. Purpose and scope

The PRD says what travel-ui is and why. This SRD says what the library must do, in testable terms, whatever its catalogue turns out to be.

Repo layout: npm workspaces (`packages/core`, `packages/cli`); library source stays in `src/` (ADR 0004).

Out of scope: everything in PRD §3 (non-goals).

### Requirement keywords

**Must** is mandatory. **Should** is expected unless a documented reason prevents it. **May** is optional. Every requirement has an ID (`FR-` functional, `NFR-` non-functional) so stories, tests and pull requests can cite it.

## 2. Decisions kept

| Topic | Decision | Alternatives weighed |
|-------|----------|----------------------|
| Docs host | **Storybook** as the public portfolio. A dedicated docs app that reuses the same stories may follow. | Dedicated app now (more control, more build). |
| Motion | **CSS spring easings**, exposed as `--tui-motion-*` tokens. No motion library. See [ADR 0003](./adr/0003-css-spring-motion-tokens.md). | A JS motion library (breaks the React-only dependency and size budgets). |
| Localisation | **Built-in strings and RTL.** English defaults, overridable messages, reference locales. | Translated docs site; no built-in strings. |
| Accessibility | **WCAG 2.2 level AA.** | AAA where feasible. |
| Theme | **Light and dark** through tokens. No theming engine (PRD §3). | Light only. |
| Carrier logos | **Bundled SVG files downloaded once from Soaring Symbols** and committed to the repo (ADR 0005). | Consumer-provided URL resolver. |
| Hosting | **GitHub Pages**, deployed by CI from `main`. Chromatic for visual review. | Vercel, Chromatic-hosted Storybook. |

## 3. Catalogue

To be decided. The previous 25-component atom, molecule and organism set was removed on 2026-12-12; the next catalogue targets a small number of large, meaningful components, pages and flows.

## 4. Visual design and motion

### 4.1 Default look

The default look is clean and editorial ([ADR 0010](./adr/0010-editorial-visual-language.md)).

- **NFR-V1** All design values must come from `--tui-*` tokens in `src/styles/tokens.css` (ADR 0001). No hard-coded colors, radii, spacing or easings in CSS.
- **NFR-V2** Tokens must resolve for light and dark through `light-dark()` and `color-scheme`. Consumers switch schemes by setting `color-scheme` on any ancestor.
- **NFR-V3** Token groups: color (surface, text, muted, border, accent, positive, negative, warning), spacing scale, radius scale, elevation, typography, focus ring, motion.
- **NFR-V4** Output must stay usable when a consumer overrides only the accent color.
- **NFR-V5** Density: spacing is airy by default. `[data-tui-density="compact"]` on any ancestor switches the spacing tokens to a compact set.

### 4.2 Motion and interaction

Motion follows the Material Design 3 split between **spatial** springs (position, size, shape: may overshoot slightly) and **effects** springs (color, opacity: no overshoot). Motion gives feedback and continuity; it never delays a task.

- **FR-M1** Motion tokens must include at least: `--tui-motion-spatial-fast`, `--tui-motion-spatial-default`, `--tui-motion-spatial-slow`, `--tui-motion-effects-fast`, `--tui-motion-effects-default`, each pairing a duration with a `linear()` spring easing.
- **FR-M2** Interactive surfaces must have pressed, hover and focus states with spring feedback.
- **FR-M3** State changes must animate: selection, expand and collapse, price change, availability change, list reordering.
- **FR-M4** Under `prefers-reduced-motion: reduce`, spatial motion must be removed. Effects may remain as short crossfades. The same behavior applies under `[data-tui-motion="reduce"]` on any ancestor.
- **NFR-M1** Motion must use only `transform`, `opacity` and color properties, so it never triggers layout (a single disclosure may animate its block size through `interpolate-size`; ADR 0010).
- **NFR-M2** Motion must not add runtime JavaScript dependencies.

## 5. Accessibility

Target: **WCAG 2.2 level AA**.

- **NFR-A1** Zero axe violations in the Storybook test run (`a11y: { test: 'error' }`).
- **NFR-A2** Text contrast at least 4.5:1 (3:1 for large text and UI boundaries) in both schemes.
- **NFR-A3** Every interactive target at least 24 × 24 CSS pixels (WCAG 2.5.8).
- **NFR-A4** Focus always visible and not obscured (WCAG 2.4.7, 2.4.11), using the shared focus-ring token.
- **FR-A1** Interactive surfaces must document and test their keyboard model in a `play` function.
- **FR-A2** Abbreviations and symbols must have accessible names: IATA codes, Day offsets, ratings, stops.
- **FR-A3** Asynchronous changes must be announced through a polite live region.
- **FR-A4** Complex interactive surfaces must be checked manually with VoiceOver (Safari) and NVDA (Firefox) before they are marked Accepted.

## 6. Localisation

- **FR-L1** Anything that formats values must accept a `locale` (BCP 47) and use native `Intl` only (ADR 0002).
- **FR-L2** Anything with built-in text must accept a `messages` prop with typed keys and English defaults.
- **FR-L3** Reference message sets: `en`, `fr`, `de`, `ar`, `ja` (long strings, RTL, CJK).
- **FR-L4** Plural-sensitive strings must use `Intl.PluralRules`, never string concatenation.
- **FR-L5** Layout must use logical CSS properties only (ADR 0001). Direction-sensitive icons must mirror in RTL.
- **FR-L6** Every story set must include `RTL` and long-translated-string coverage.
- **FR-L7** Times must always display in Place-local time (ADR 0002).

## 7. Non-functional requirements

| ID | Requirement |
|----|-------------|
| NFR-1 | Size budgets are set per catalogue entry once the catalogue exists (PRD §5). |
| NFR-2 | Rendering is server-safe: no browser-only API calls during render. |
| NFR-3 | Supported browsers: the last two versions of Chrome, Edge, Firefox and Safari, including iOS Safari. Features with less support (`linear()`, `light-dark()`) must fall back gracefully. |
| NFR-4 | Fixtures and prompts contain no personal data (CONTRIBUTING.md §5). |

## 8. Open questions

1. The new catalogue: which large components, pages and flows.
2. Documentation-site structure for the new catalogue (the per-component page template was removed).
3. Phase 2 docs app framework (Vite SPA, Astro or Next.js).
