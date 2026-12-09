# Sprint plan to finish v1

> Scope-based sprints that take travel-ui from zero components to the [SRD §9](./SRD.md#9-acceptance-criteria-for-v1) acceptance criteria.

- **Status:** Draft (2026-12-09)
- **Related:** [SRD](./SRD.md), [PRD](./PRD.md), [CONTRIBUTING.md](../CONTRIBUTING.md), [COMPONENTS.md](./COMPONENTS.md)

## How to read this plan

There is no fixed team size and no deadline, so a sprint is a **batch of scope with exit criteria**, not a block of calendar time. A sprint ends when its exit criteria are true. Sprints run in order; each one leaves `main` green and deployed.

Every component in every sprint follows the CONTRIBUTING.md definition of done and the SRD §3.4 requirements (FR-C1 to FR-C6). Each component also ships its `*.prompt.md` (FR-PR1) and a conclusion in its `*.mdx`. Those are not repeated per sprint.

Effort is a relative size, not a duration: **S** (a few focused sessions), **M**, **L**.

## Sprint 0: Foundations and decisions (M)

Nothing else can start cleanly until these exist.

| Work | Requirement |
|------|-------------|
| Commit the pending docs (PRD, SRD, ADR 0003, glossary, inventory). | |
| Fix doc drift: CONTRIBUTING.md still lists `ProviderLogo`, `SeatMap` and `Cart` in its examples and build order, while the SRD says `CarrierLogo` and defers `SeatMap`. | |
| Write the Normalized data model types (Money, Place-local time, Offer, Segment, Leg, Traveler, Availability, Fare brand, Baggage allowance) with their typed fixtures base. | FR-C3, CONTRIBUTING §5 |
| Full token set: color (light/dark via `light-dark()`), spacing, radius, elevation, typography, focus ring, motion springs. | NFR-V1 to V3, FR-M1, ADR 0003 |
| Shared `messages` and `Intl.PluralRules` helper, so every component gets `locale` and `messages` the same way. | FR-L1, FR-L2, FR-L4 |
| Storybook toolbar: locale, direction, color scheme, reduced motion. | FR-D4 |
| CI additions: size-budget check and GitHub Pages deploy of Storybook from `main`, after the test gate. | NFR-1, FR-D7 |
| ADR 0004: package and registry layout; npm workspaces with `packages/core` and a `packages/cli` stub from Sprint 0. | PRD §6.1 |
| Spec for the registry CLI commands and install-directory resolution (see decision D2). Document only, no code. | SRD §10.1 |

**Exit:** a story in light/dark, LTR/RTL, reduced motion renders from tokens; CI deploys a (nearly empty) site; ADR 0004 and the CLI spec are written.

## Sprint 1: Money and time atoms (M)

`Price`, `DateTime`, `Duration`. These cause the most bugs (PRD §1), so they come first and validate the helper, the fixtures and the page template.

**Exit:** 3 components Accepted; `en`, `fr`, `de`, `ar`, `ja` reference messages exist for them; a JPY, KWD and Day offset fixture passes; atom size < 2 kB. Status flips to Accepted only after human approval of the Chromatic baselines and native review of the fr/de/ar/ja messages.

## Sprint 2: Identity atoms (M)

`LocationCode`, `StopsIndicator`, `Rating`, `CarrierLogo`.

`CarrierLogo` is blocked by decision D3: the single public source must be named and its licence checked first. Work: a download script that fetches the logos once into `assets/carriers/` (SVG where possible), a registry entry so `add CarrierLogo` copies only the files used, a text fallback for unknown carriers, and a record of source and licence (ADR 0005). Logos are not part of the JS size budget.

**Exit:** 4 components Accepted; IATA, Day offset and stops have accessible names (FR-A2). Status flips to Accepted only after human approval of the Chromatic baselines and native review of the fr/de/ar/ja messages.

## Sprint 3: State atoms and atom checkpoint (M)

`AvailabilityBadge`, `BaggageAllowance`, then a checkpoint over all 9 atoms: size budget, axe, contrast in both schemes, visual baseline approved in Chromatic.

**Exit:** 9 of 9 atoms Accepted or Rejected with limits. Fix shared problems in the atom, not in consumers (CONTRIBUTING §6).

## Sprint 4: Docs site, phase 1 (L)

Built now, with 9 real components to test it on, so molecules and organisms land into a finished template.

| Work | Requirement |
|------|-------------|
| Custom Storybook theme, light and dark, with the logo. | FR-D1 |
| Component page template: header with status and hypothesis, install, copy code, copy prompt, states gallery, data contract, accessibility, localisation, customization, limits. Copy buttons with animated check and live-region announcement. | FR-P1 to P13 |
| Sidebar grouped by level with status. | FR-D3 |
| Search by name and travel state. | FR-D5 |
| `llms.txt` and `llms-full.txt` generated at build. CI check that each prompt mentions every public prop. | FR-D8, FR-PR4 |
| Landing page with the live composition. It can use placeholders for components that do not exist yet. | FR-D2 |
| 375 px and WCAG 2.2 AA check of the site itself. | FR-D6 |

**Exit:** all 9 atom pages have FR-P1 to P11; site live on GitHub Pages.

## Sprint 5: Itinerary molecules (M)

`Segment`, `LegSummary`, `ConnectionInfo`. First compositions; proves that atoms compose without provider branches.

**Exit:** multi-segment, open-jaw, codeshare, overnight and self-transfer fixtures pass; spring feedback on interactive parts (FR-M2, FR-M3).

## Sprint 6: Commerce molecules (L)

`PriceBreakdown`, `OfferCard`, `TravelerRow`, `RoomOption`.

**Exit:** expired, repriced and sold-out Offers each have a designed, animated state; repricing is announced through a polite live region (FR-A3).

## Sprint 7: Registry CLI (L)

Moved after the molecules so the component dependency graph is real. Implements the CLI in the existing `packages/cli` stub, following [CLI.md](./CLI.md): `add`, `diff`, `update`, install-directory choice, per-component dependency metadata (FR-C4), no silent overwrite of consumer edits (PRD §6.1).

**Exit:** in a clean Vite and a clean Next.js project, `npx @travel-ui/cli add Price` (working name, see ADR 0004) renders a component in under 5 minutes with no config change (PRD §5); `add OfferCard` pulls in only what it composes.

## Sprint 8: ResultsList (L)

Large list with sort, focus retention, live-region result counts, keyboard model, reorder animation. Hardest performance target.

**Exit:** 200-Offer fixture, no interaction > 100 ms in CI; keyboard model tested in a `play` function (FR-A1).

## Sprint 9: SearchForm (L)

Origin and destination, date grid, Traveler counts, round-trip and Open-jaw. Largest keyboard surface.

**Exit:** keyboard model tested; RTL and long-string stories pass; date input uses `Intl` only.

## Sprint 10: Itinerary and OfferComparison (L)

`Itinerary` (Legs, Connections, Travelers) and `OfferComparison` (up to 3 Offers, Fare brand differences).

**Exit:** 20 of 20 components Accepted or Rejected with recorded limits.

## Sprint 11: Release hardening (M)

| Work | Requirement |
|------|-------------|
| Manual VoiceOver (Safari) and NVDA (Firefox) pass on all four organisms, recorded in their `*.mdx`. | FR-A4 |
| Finish the landing page with real components. | FR-D2 |
| Full SRD §9 audit: inventory, CI gate, page sections, toolbar, `llms.txt`, size budgets. | SRD §9 |
| Browser fallbacks checked (`linear()`, `light-dark()`) in last-two-versions Chrome, Edge, Firefox, Safari, iOS Safari. | NFR-4 |
| LCP < 2.5 s on first component page. | NFR-3 |
| Publish the npm packages (shared utilities, types, CLI), tag v1.0.0, update README. | PRD §6.1 |
| Publish `@travel-ui/core` and the CLI under the decided names. | PRD §6.1, D5 |

**Exit:** every SRD §9 criterion is true. v1 ships. `SeatMap` is the first item of v1.1.

## Decisions to take

These block or reshape sprints. A recommendation is given for each.

| ID | Decision | Blocks | Recommendation |
|----|----------|--------|----------------|
| D1 | ~~Registry CLI and shared npm package in v1?~~ **Decided: yes.** Added to SRD §9 criterion 6. | | Done |
| D2 | Registry CLI command set and install-directory resolution. **Decided:** `add`, `diff` and `update`, with the directory in `travel-ui.json` written on first `add`. See [CLI.md](./CLI.md). | Sprint 7 | Done |
| D3 | `CarrierLogo` source. **Decided:** bundle SVGs downloaded from [Soaring Symbols](https://github.com/soaring-symbols/soaring-symbols) into the repo. Keep its disclaimer (logos belong to the airlines, not covered by the MIT licence) in the docs page and the registry entry. | Sprint 2 | Done. Trademark risk recorded in [ADR 0005](./adr/0005-carrier-logos-from-soaring-symbols.md). |
| D4 | Phase 2 docs app framework. | After v1 | Defer, per SRD §10.3. |
| D5 | npm package names (`@travel-ui/*` are working names; unscoped `travel-ui` is taken). | Sprint 7 | Decide before Sprint 7; check `@travel-ui` org availability on npm. |

## Risks

- **Sprints 8 to 10 carry the risk.** Organisms have the hardest hypotheses and the manual screen reader pass. If scope must be cut, defer `OfferComparison` to v1.1 with `SeatMap`.
- **Logo licensing.** Airline logos are trademarks and many public sets have unclear licences. Redistributing them inside consumer repos is the risk. If the licence does not allow it, fall back to text-only and keep the download script as an opt-in for consumers.
- **Token renames are breaking** (ADR 0003 consequences). Finish the token set in Sprint 0 and treat later renames as costly.
- **Docs site before molecules** (Sprint 4) means the landing page is incomplete until Sprint 11. Accepted trade: the page template is proven early.
