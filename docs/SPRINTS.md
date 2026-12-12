# Sprint plan to finish v1

> Scope-based sprints that take travel-ui from zero components to the [SRD §9](./SRD.md#9-acceptance-criteria-for-v1) acceptance criteria.

- **Status:** Draft (2026-12-09); Sprints 7 to 11 built (2026-12-10)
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

**Exit:** 3 components Accepted; `en`, `fr`, `de`, `ar`, `ja` reference messages exist for them; a JPY, KWD and Day offset fixture passes; atom size < 2 kB. Status flips to Accepted when the checkpoint is green and the Chromatic baselines are approved. Native review of the fr/de/ar/ja messages does not block it; unreviewed locales are recorded in the component's Limits.

## Sprint 2: Identity atoms (M)

`LocationCode`, `StopsIndicator`, `Rating`, `CarrierLogo`.

`CarrierLogo` is blocked by decision D3: the single public source must be named and its licence checked first. Work: a download script that fetches the logos once into `assets/carriers/` (SVG where possible), a registry entry so `add CarrierLogo` copies only the files used, a text fallback for unknown carriers, and a record of source and licence (ADR 0005). Logos are not part of the JS size budget.

**Exit:** 4 components Accepted; IATA, Day offset and stops have accessible names (FR-A2). Status flips to Accepted when the checkpoint is green and the Chromatic baselines are approved. Native review of the fr/de/ar/ja messages does not block it; unreviewed locales are recorded in the component's Limits.

## Sprint 3: State atoms and atom checkpoint (M)

`AvailabilityBadge`, `BaggageAllowance`, then a checkpoint over all 9 atoms: size budget, axe in both schemes, contrast in both schemes, visual baseline approved in Chromatic.

Decisions: `available` renders a badge; weight-only baggage allowances are a documented limit of `BaggageAllowance` (the model requires a piece count); a failing checkpoint fails CI; native review does not block Accepted.

**Exit:** 9 of 9 atoms Accepted or Rejected with limits. Fix shared problems in the atom, not in consumers (CONTRIBUTING §6).

### Sprint 3 atom checkpoint

Run `npm run checkpoint` (typecheck, `npm test`, `npm run test:dark`, build, built-CSS checks, `npm run size`). Last run: all green, 2026-12-09. Sizes are min+gzip bytes with core bundled (limit 2000 B).

| Atom | Size | Axe light | Axe dark | Contrast | Spoken names | Consistency | Chromatic baseline approved | Native review fr/de/ar/ja | Status |
|------|------|-----------|----------|----------|--------------|-------------|-----------------------------|---------------------------|--------|
| Price | 1200 B | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |
| DateTime | 1608 B | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |
| Duration | 1110 B | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |
| LocationCode | 753 B | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |
| StopsIndicator | 1754 B | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |
| Rating | 1587 B | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |
| CarrierLogo | 1350 B | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |
| AvailabilityBadge | 1212 B | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |
| BaggageAllowance | 1491 B | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |

Columns: Size = `npx size-limit --json`. Axe light/dark = `npm test` and `npm run test:dark`. Contrast = `src/styles/contrast.test.ts`. Spoken names = preview `afterEach` guard (aria-hidden text needs a hidden sibling or a labelled ancestor; a hidden name is never empty), plus `play` assertions where the atom has a hidden name. Not a screen-reader audit: manual VoiceOver and NVDA checks are pending. Consistency = `src/atoms/consistency.test.ts`. ✅ = green in the last checkpoint run, ☐ = not done. Native review is recorded as a limit in each component's `*.mdx` and is never a gate.

**What flips an atom to Accepted:** all of (1) the checkpoint is green in CI, and (2) its Chromatic baselines are approved. Then, in one commit: change the `*.mdx` status line to `**Status:** Accepted`, change the `COMPONENTS.md` row to `Accepted` and drop "pending Chromatic baseline approval" from its text, change the `status:*` tag in the stories meta (`status:in-progress` to `status:accepted`, or `status:rejected`), and tick the Chromatic column above. The consistency test enforces that the `*.mdx` status, the inventory row and the tag agree, and the tag drives the sidebar badge.

**Human steps (the agent cannot do these):**

1. Create a Chromatic project for the repository and copy its project token.
2. Add the token as the repository secret `CHROMATIC_PROJECT_TOKEN` (GitHub, Settings, Secrets and variables, Actions).
3. Re-run the `visual` job in CI. The first run records every story as a new baseline.
4. Review and approve the baselines in the Chromatic UI, light and dark, LTR and RTL.
5. Flip the status of each approved atom as described above.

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

**Status (2026-12-09): built, pending merge and human steps.** Decisions are in [ADR 0006](./adr/0006-docs-site-blocks-and-status-tags.md). Local gate: `npm run checkpoint`, `npm run build-storybook`, `npm run audit:site` (35 of 35 checks: every docs page, the manager and its 375 px toolbar in light and dark, six search terms) and `npx vitest run --project unit` are green. The nine pages use the shared doc blocks and `consistency.test.ts` enforces FR-P1 to P11. `open-jaw` search finds nothing until the molecules exist (Sprint 5, now done). The audit lists one Storybook-owned manager exclusion (`label-content-name-mismatch` on the mobile navigation button; no upstream issue is filed yet, see human step 6).

**Exit checklist:**

- [x] Theme in light and dark with the logo, colours tested against `tokens.css` (FR-D1). The logo is a placeholder.
- [x] Sidebar order and a status badge with an accessible label per atom (FR-D3).
- [x] Search by name and by `sold out`, `RTL`, `expired`, `overnight`, `codeshare` (FR-D5).
- [x] `llms.txt`, `llms-full.txt` and `prompts/*.md` built and tested (FR-D8, FR-PR4).
- [x] Landing page with the live composition, install command and links (FR-D2). The copy is an agent draft.
- [x] Copy buttons with check animation and live-region announcement (FR-P12).
- [x] FR-P1 to P11 enforced on 9 of 9 atom pages (FR-P13).
- [x] Site audit: zero axe violations at 375 px in both schemes, no horizontal scroll, no 404 under `/travel-ui/` (FR-D6).
- [x] `npm run checkpoint` green, size budgets unchanged.
- [ ] CI `site` and `test` green on the PR, and `deploy-storybook` deploys the audited artifact on `main` (FR-D7). Needs the PR.
- [ ] Site live at https://anasdeyra.github.io/travel-ui/ including `/travel-ui/llms.txt`. Needs the merge.

**Human steps (the agent cannot do these):**

1. Approve or replace the placeholder logo (`assets/brand/logo.svg`, `logo-dark.svg`, `icon.svg`).
2. Review and edit the landing page copy in `src/Introduction.mdx` (marked as draft).
3. Confirm the GitHub Pages source is "GitHub Actions" (Settings, Pages). The deploy job now ships the artifact from the `site` job.
4. Merge the Sprint 4 PR to `main`, then check the live site and `/travel-ui/llms.txt`.
5. Chromatic, as in Sprint 3 (project token, baseline approval, status flips). The new hidden stories add snapshots.
6. File an upstream Storybook issue for the mobile navigation button (`label-content-name-mismatch`: visible story title, `aria-label` "Open navigation menu"), then link it in `MANAGER_EXCLUSIONS` in `scripts/audit-site.mjs`. The exclusion now links only a related issue (same rule, different element); none is filed for this button.
6. Optional: a VoiceOver or NVDA check that "Code copied" is spoken once per click. The tests prove the live region's content, not the speech.

## Sprint 5: Itinerary molecules (M)

`Segment`, `LegSummary`, `ConnectionInfo`. First compositions; proves that atoms compose without provider branches.

**Exit:** multi-segment, open-jaw, codeshare, overnight and self-transfer fixtures pass; spring feedback on interactive parts (FR-M2, FR-M3).

**Status (2026-12-09): built, pending merge and human steps.** Decisions are in [ADR 0007](./adr/0007-itinerary-molecules-connection-data.md). Local gate: `npm run checkpoint`, `npm run build-storybook`, `npm run audit:site` (42 of 42 checks: 14 docs pages in both schemes, the manager, eight search terms including `open-jaw` and `self-transfer`) and `npx vitest run --project unit` are green. The three molecule pages use the shared doc blocks and `consistency.test.ts` enforces FR-P1 to P11 on them.

**Checkpoint (molecules):** Size = `npx size-limit --json`, one molecule alone with its composed atoms and core bundled, budget 5 kB.

| Molecule | Size | Axe light | Axe dark | Contrast | Spoken names | Consistency | Chromatic baseline approved | Native review fr/de/ar/ja | Status |
|----------|------|-----------|----------|----------|--------------|-------------|-----------------------------|---------------------------|--------|
| Segment | 3274 B | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |
| ConnectionInfo | 2652 B | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |
| LegSummary | 4862 B | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |

**Known limits:**

- `Segment` reads "Operated by" before the flight number, so a screen reader hears the operating carrier first. Not reordered yet.
- `LegSummary` has little headroom: 4862 of 5000 B. Any growth needs a size review first (a shared `safeIntl` in core would fold the duplicate in `StopsIndicator`).
- `LegSummary` row has a long screen-reader name, and `open` is uncontrolled.
- Translations are pending native review, as for the atoms.

**Exit checklist:**

- [x] Fixtures exist, are typed and every story using them passes: multi-segment (`twoStops`), open-jaw (`offers.openJaw`), codeshare, overnight, self-transfer.
- [x] Fixture durations equal the elapsed time of their clocks.
- [x] No provider branch in any molecule; data comes only from model types.
- [x] `LegSummary` disclosure: keyboard toggle, state layer, focus ring and spring chevron/panel tested in `play`; reduced motion removes spatial motion (FR-M2, M3, M4). Spring feel needs a human look, see step 3.
- [x] RTL, LongTranslatedStrings and Dark stories for all three.
- [x] `fr`/`de`/`ar`/`ja` messages including the composed atoms' keys.
- [x] `consistency.test.ts` covers the 3 molecules.
- [x] `npm run checkpoint` green, molecule budgets met.
- [x] `npm run build-storybook && npm run audit:site` green; `open-jaw` and `self-transfer` find their molecule.
- [x] `llms.txt` lists a Molecules section.
- [x] ADR 0007, glossary terms, SRD amendments.
- [ ] All three pages flip to Accepted. Needs Chromatic baseline approval.
- [ ] Spring feedback on interactive parts reviewed by a human (FR-M2, FR-M3).

**Human steps (the agent cannot do these):**

1. Merge the Sprint 5 PR to `main` and check the live site.
2. Chromatic, as in Sprint 3: re-run `visual`, approve the new molecule baselines (light, dark, LTR, RTL), then flip each molecule's status as described under Sprint 3.
3. Try the `LegSummary` disclosure by hand (mouse, keyboard, reduced motion) and judge the spring feel (FR-M2, FR-M3).
4. Decide whether `Segment` should read the flight number before "Operated by".
5. Optional: native review of the fr/de/ar/ja messages.

## Sprint 6: Commerce molecules (L)

`PriceBreakdown`, `OfferCard`, `TravelerRow`, `RoomOption`.

**Exit:** expired, repriced and sold-out Offers each have a designed, animated state; repricing is announced through a polite live region (FR-A3).

**Status (2026-12-10): built, pending merge and human steps.** Decisions are in [ADR 0008](./adr/0008-commerce-molecules.md). The four molecules are registered (exports, size budgets, inventory, docs landing, audit, `llms.txt`). The landing page shows the real `OfferCard` repricing through its own live region.

**Checkpoint (molecules):** Size = `npx size-limit --json`, one molecule alone with its composed atoms and core bundled. Budget 5 kB, 7.5 kB for OfferCard (it composes LegSummary).

| Molecule | Size | Axe light | Axe dark | Contrast | Spoken names | Consistency | Chromatic baseline approved | Native review fr/de/ar/ja | Status |
|----------|------|-----------|----------|----------|--------------|-------------|-----------------------------|---------------------------|--------|
| PriceBreakdown | 2.24 kB | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |
| TravelerRow | 1.25 kB | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |
| RoomOption | 3.89 kB | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |
| OfferCard | 6994 B (limit 7.5 kB) | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |

**Known limits:**

- `OfferCard` has 506 B of headroom under 7.5 kB. Any growth needs a size review first.
- No countdown or timer: `expired` follows the consumer's `now`.
- `previousPrice` means repricing only; a promotional was-price cannot be shown.
- Translations are pending native review, as for the atoms and Sprint 5.

**Exit checklist:**

- [x] OfferCard `SoldOut`, `Expired`, `RepricedUp` and `RepricedDown` each have a designed state and a transition on change only. Spring and reduced-motion feel needs a human look, see step 4.
- [x] `StateChanges` proves the reprice announcement: one `role="status"` per card, the new text once, no mutation on an identical re-render, focus kept on the `aria-disabled` button.
- [x] RoomOption has the same three states and the same region.
- [x] Breakdown fixtures add up (BigInt test); no component adds, multiplies or rounds Money.
- [x] RTL, LongTranslatedStrings, Japanese and Dark stories for all four; fr, de, ar, ja sets.
- [x] A message key shared by several components has one English default (`consistency.test.ts`).
- [x] `npm run checkpoint` green, budgets met.
- [x] `npm run build-storybook && npm run audit:site` green; `repriced` and `free cancellation` searches resolve.
- [x] ADR 0008, glossary, SRD and CONTRIBUTING amendments.
- [x] Landing shows a real OfferCard repricing with one live region (FR-D2).
- [ ] All four pages flip to Accepted. Needs Chromatic baseline approval.

**Human steps (the agent cannot do these):**

1. Merge the Sprint 6 PR to `main` and check the live site.
2. Chromatic, as in Sprint 3: approve the new baselines, including the `StateChanges` final frames, then flip each status.
3. VoiceOver (Safari) and NVDA (Firefox) on OfferCard `StateChanges`: is a reprice spoken once, politely, with the new price? Is sold out spoken? Does focus survive?
4. Judge the state stripe and notice motion by eye, including reduced motion (FR-M3).
5. Optional: native review of the new messages. Watch `priceUp` and `priceDown` (traveler-facing claims) and the ja name order.

## Sprint 6b: Visual language (L)

Redo the default look before any organism is built, so organisms are styled once. Decisions in [ADR 0010](./adr/0010-editorial-visual-language.md). Numbered 6b so later sprint references stay valid.

| PR | Work | Requirement |
|----|------|-------------|
| 1 | Rewrite `tokens.css`: blue accent, Apple neutrals and status colors, display type and tracking, radius 8/12/18/24, hairline and shadow, compact density, damping 0.7 springs, press scale 0.97. Contrast test updated. | NFR-V1 to V5, NFR-A2, FR-M1 |
| 2 | Restyle the 9 atoms and 7 molecules: pills, display prices and times, springing disclosure height, price bump, hover lift, enter stagger, chevron springs. Compact density and reduced motion stories. Re-approve Chromatic baselines. | FR-M2, FR-M3, FR-M4, NFR-M1 |
| 3 | Reskin the docs site and landing page on the same tokens with the system font stack. | FR-D2 |

**Exit:** checkpoint green in light, dark and reduced motion; every Chromatic baseline re-approved; contrast test passes for every token pair in both schemes.

## Sprint 7: Search field organisms (L)

The three field components `SearchForm` composes, built first so the form is assembly, not invention. Each is an interactive organism (`"use client"`), keyboard-first, RTL-safe and uses `Intl` only. See [ADR 0009](./adr/0009-search-and-filter-organisms.md).

| Component | Notes |
|-----------|-------|
| `Autosuggest` | Combobox keyboard model, announced result count, loading, empty and error states (FR-C7). Suggestions arrive from the consumer; no network code. |
| `DateRangePicker` | Departure and return, or check-in and check-out; month grid from `Intl`; one-way (single date) mode; RTL; long ranges. |
| `PassengerStepper` | Adults, children with ages, infants and rooms; min and max limits; one accessible value per control. |

**Exit:** all three Accepted or Rejected with recorded limits; keyboard models tested in `play` functions (FR-A1); RTL and long-string stories pass.

**Status (2026-12-10): built, pending merge and human steps.** Decisions are in [ADR 0009](./adr/0009-search-and-filter-organisms.md) and [ADR 0010](./adr/0010-organism-budget-and-interaction.md). Exit met: keyboard models are tested in `play` functions (FR-A1). Autosuggest follows the APG combobox pattern with an announced result count. Size = `npx size-limit --json`, one component alone with composed parts and core bundled. Budget 12 kB per organism (ADR 0010), 5 kB per molecule.

| Organism | Size | Axe light | Axe dark | Contrast | Spoken names | Consistency | Chromatic baseline approved | Native review fr/de/ar/ja | Status |
|---|---|---|---|---|---|---|---|---|---|
| Autosuggest | 2.52 kB (limit 12 kB) | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |
| DateRangePicker | 3.29 kB (limit 12 kB) | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |
| PassengerStepper | 2.60 kB (limit 12 kB) | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |

**Known limits:**

- Suggestions come from the consumer; no network code, no fuzzy matching.
- DateRangePicker uses `Intl` only; no timezone conversion of picked dates.
- Translations are pending native review.

**Exit checklist:**

- [x] `npm run checkpoint`, `npm run build-storybook` and `npm run audit:site` green; budgets met; `en`, `fr`, `de`, `ar`, `ja` message sets; RTL, LongTranslatedStrings and Dark stories.
- [ ] Pages flip to Accepted. Needs Chromatic baseline approval and the screen reader passes.

**Human steps (the agent cannot do these):**

1. Chromatic, as in Sprint 3: approve the new baselines, then flip each status.
2. VoiceOver (Safari) and NVDA (Firefox) pass per component (FR-A4, required before Accepted).
3. Judge motion and feel by eye, including reduced motion (FR-M3).
4. Native review of the new messages (fr, de, ar, ja).


## Sprint 8: Filters, rating summary and loading states (M)

| Work | Requirement |
|------|-------------|
| `FilterChips`: toggle chips with selected state and counts, price buckets, announced result change. | FR-C6, FR-A3 |
| `RatingSummary`: score, review count, rating bars, link to third-party reviews. | |
| Loading state (skeleton placeholder, same layout, `aria-busy`) added to `OfferCard` and `RoomOption`; each existing component's `*.mdx` gets a loading story. | FR-C7 |

**Exit:** `FilterChips` and `RatingSummary` Accepted or Rejected with recorded limits; `OfferCard` and `RoomOption` loading stories pass axe and show zero layout shift.

**Status (2026-12-10): built, pending merge and human steps.** `FilterChips` and `RatingSummary` are registered; `OfferCard` and `RoomOption` gained a loading state with a shared `loading` message. Deviation: `RatingSummary` shows 4 bars (the plan listed a different count). Size = `npx size-limit --json`, one component alone with composed parts and core bundled. Budget 12 kB per organism (ADR 0010), 5 kB per molecule.

| Component | Size | Axe light | Axe dark | Contrast | Spoken names | Consistency | Chromatic baseline approved | Native review fr/de/ar/ja | Status |
|---|---|---|---|---|---|---|---|---|---|
| FilterChips | 2.12 kB (limit 12 kB) | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |
| RatingSummary | 2.08 kB (limit 5 kB) | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |
| OfferCard (with loading) | 7.26 kB (limit 7.5 kB) | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |
| RoomOption (with loading) | 4.12 kB (limit 5 kB) | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ (re-approve) | ☐ (limit) | In progress |

**Known limits:**

- `OfferCard` has about 240 B of headroom under 7.5 kB. Any growth needs a size review first.
- `RatingSummary` bars are per-category scores, not a star distribution (ADR 0010); its loading placeholder matches four bars.
- Translations are pending native review.

**Exit checklist:**

- [x] `npm run checkpoint`, `npm run build-storybook` and `npm run audit:site` green; budgets met; `en`, `fr`, `de`, `ar`, `ja` message sets; RTL, LongTranslatedStrings and Dark stories.
- [ ] Pages flip to Accepted. Needs Chromatic baseline approval and the screen reader passes.

**Human steps (the agent cannot do these):**

1. Chromatic, as in Sprint 3: approve the new baselines, then flip each status.
2. VoiceOver (Safari) and NVDA (Firefox) pass per component (FR-A4, required before Accepted).
3. Judge motion and feel by eye, including reduced motion (FR-M3).
4. Native review of the new messages (fr, de, ar, ja).
5. Re-approve the changed `OfferCard` and `RoomOption` Chromatic baselines (loading state added).


## Sprint 9: ResultsList (L)

Large list with sort, focus retention, live-region result counts, keyboard model, reorder animation, and a loading state (FR-C7). Hardest performance target. Hosts `FilterChips` (Sprint 8) and announces the filtered result count.

**Exit:** 200-Offer fixture, no interaction > 100 ms in CI; keyboard model tested in a `play` function (FR-A1).

**Status (2026-12-10): built, pending merge and human steps.** `ResultsList` is registered (200-Offer fixture, sort, roving keyboard model, kept focus, announced result count, reorder animation, loading). Size = `npx size-limit --json`, one component alone with composed parts and core bundled. Budget 12 kB per organism (ADR 0010), 5 kB per molecule.

| Organism | Size | Axe light | Axe dark | Contrast | Spoken names | Consistency | Chromatic baseline approved | Native review fr/de/ar/ja | Status |
|---|---|---|---|---|---|---|---|---|---|
| ResultsList | 9.63 kB (limit 12 kB) | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |

**Known limits:**

- 9.63 kB of 12 kB: little room for more. Filtering is the consumer's job; `ResultsList` hosts `FilterChips` and announces the filtered count.
- The `Large 200` sort-timing assertion (< 100 ms) measured 105.7 ms once under heavy machine load and passes alone; if it flakes in CI, widen the budget or run the project serially.
- Translations are pending native review.

**Exit checklist:**

- [x] `npm run checkpoint`, `npm run build-storybook` and `npm run audit:site` green; budgets met; `en`, `fr`, `de`, `ar`, `ja` message sets; RTL, LongTranslatedStrings and Dark stories.
- [ ] Pages flip to Accepted. Needs Chromatic baseline approval and the screen reader passes.

**Human steps (the agent cannot do these):**

1. Chromatic, as in Sprint 3: approve the new baselines, then flip each status.
2. VoiceOver (Safari) and NVDA (Firefox) pass per component (FR-A4, required before Accepted).
3. Judge motion and feel by eye, including reduced motion (FR-M3).
4. Native review of the new messages (fr, de, ar, ja).


## Sprint 10: SearchForm (L)

Composes `Autosuggest`, `DateRangePicker` and `PassengerStepper` (Sprint 7) with the trip-type toggle (round trip, one way, multi-city), swap button, round-trip and Open-jaw. Largest keyboard surface.

**Exit:** keyboard model tested; RTL and long-string stories pass; date input uses `Intl` only; the three field components are reused, not rebuilt.

**Status (2026-12-10): built, pending merge and human steps.** `SearchForm` is registered; it reuses the three Sprint 7 field components. Deviation: the carrier-logo `logoBaseUrl` prop was removed from the new organisms (consumers set the base path once, as in the molecules). Size = `npx size-limit --json`, one component alone with composed parts and core bundled. Budget 12 kB per organism (ADR 0010), 5 kB per molecule.

| Organism | Size | Axe light | Axe dark | Contrast | Spoken names | Consistency | Chromatic baseline approved | Native review fr/de/ar/ja | Status |
|---|---|---|---|---|---|---|---|---|---|
| SearchForm | 7.84 kB (limit 12 kB) | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |

**Known limits:**

- Round trip, one way, multi-city and open-jaw; no multi-currency or cabin-class fields.
- Validation messages come from `SearchForm.messages.ts`; submit hands the consumer a Flight search.
- Translations are pending native review.

**Exit checklist:**

- [x] `npm run checkpoint`, `npm run build-storybook` and `npm run audit:site` green; budgets met; `en`, `fr`, `de`, `ar`, `ja` message sets; RTL, LongTranslatedStrings and Dark stories.
- [ ] Pages flip to Accepted. Needs Chromatic baseline approval and the screen reader passes.

**Human steps (the agent cannot do these):**

1. Chromatic, as in Sprint 3: approve the new baselines, then flip each status.
2. VoiceOver (Safari) and NVDA (Firefox) pass per component (FR-A4, required before Accepted).
3. Judge motion and feel by eye, including reduced motion (FR-M3).
4. Native review of the new messages (fr, de, ar, ja).


## Sprint 11: Itinerary and OfferComparison (L)

`Itinerary` (Legs, Connections, Travelers) and `OfferComparison` (up to 3 Offers, Fare brand differences).

**Exit:** 25 of 25 components Accepted or Rejected with recorded limits. (Built; Accepted needs the human steps below.)

**Status (2026-12-10): built, pending merge and human steps.** `Itinerary` and `OfferComparison` are registered. Result: 25 of 25 components built; all stay `In progress` until the human steps are done. Fixed during integration: Itinerary's `LoadingToLoaded` twin stories were built by a helper the Storybook indexer cannot see, so the docs page failed; they are now written in place. Size = `npx size-limit --json`, one component alone with composed parts and core bundled. Budget 12 kB per organism (ADR 0010), 5 kB per molecule.

| Organism | Size | Axe light | Axe dark | Contrast | Spoken names | Consistency | Chromatic baseline approved | Native review fr/de/ar/ja | Status |
|---|---|---|---|---|---|---|---|---|---|
| Itinerary | 7.74 kB (limit 12 kB) | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |
| OfferComparison | 5.83 kB (limit 12 kB) | ✅ | ✅ | ✅ | ✅ (guard) | ✅ | ☐ | ☐ (limit) | In progress |

**Known limits:**

- `OfferComparison` compares up to 3 Offers.
- Full library: 21.04 kB min+gzip against the 30 kB limit.
- Translations are pending native review.

**Exit checklist:**

- [x] `npm run checkpoint`, `npm run build-storybook` and `npm run audit:site` green; budgets met; `en`, `fr`, `de`, `ar`, `ja` message sets; RTL, LongTranslatedStrings and Dark stories.
- [ ] Pages flip to Accepted. Needs Chromatic baseline approval and the screen reader passes.

**Human steps (the agent cannot do these):**

1. Chromatic, as in Sprint 3: approve the new baselines, then flip each status.
2. VoiceOver (Safari) and NVDA (Firefox) pass per component (FR-A4, required before Accepted).
3. Judge motion and feel by eye, including reduced motion (FR-M3).
4. Native review of the new messages (fr, de, ar, ja).


## Sprint 12: Registry CLI (L)

Deliberately the last build sprint, just before release hardening: the CLI copies components and their dependencies, so it is built once all 25 components exist and the dependency graph is final. Implements the CLI in the existing `packages/cli` stub, following [CLI.md](./CLI.md): `add`, `diff`, `update`, install-directory choice, per-component dependency metadata (FR-C4), no silent overwrite of consumer edits (PRD §6.1).

**Exit:** in a clean Vite and a clean Next.js project, `npx @travel-ui/cli add Price` (working name, see ADR 0004) renders a component in under 5 minutes with no config change (PRD §5); `add OfferCard` pulls in only what it composes.

## Sprint 13: Release hardening (M)

| Work | Requirement |
|------|-------------|
| Manual VoiceOver (Safari) and NVDA (Firefox) pass on all eight organisms, recorded in their `*.mdx`. | FR-A4 |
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
| D2 | Registry CLI command set and install-directory resolution. **Decided:** `add`, `diff` and `update`, with the directory in `travel-ui.json` written on first `add`. See [CLI.md](./CLI.md). | Sprint 12 | Done |
| D3 | `CarrierLogo` source. **Decided:** bundle SVGs downloaded from [Soaring Symbols](https://github.com/soaring-symbols/soaring-symbols) into the repo. Keep its disclaimer (logos belong to the airlines, not covered by the MIT licence) in the docs page and the registry entry. | Sprint 2 | Done. Trademark risk recorded in [ADR 0005](./adr/0005-carrier-logos-from-soaring-symbols.md). |
| D4 | Phase 2 docs app framework. | After v1 | Defer, per SRD §10.3. |
| D5 | npm package names (`@travel-ui/*` are working names; unscoped `travel-ui` is taken). | Sprint 12 | Decide before Sprint 12; check `@travel-ui` org availability on npm. |

## Risks

- **Sprints 7 to 11 carry the risk.** Organisms have the hardest hypotheses and the manual screen reader pass. If scope must be cut, defer `OfferComparison` to v1.1 with `SeatMap`.
- **Logo licensing.** Airline logos are trademarks and many public sets have unclear licences. Redistributing them inside consumer repos is the risk. If the licence does not allow it, fall back to text-only and keep the download script as an opt-in for consumers.
- **Token renames are breaking** (ADR 0003 consequences). Finish the token set in Sprint 0 and treat later renames as costly.
- **Docs site before molecules** (Sprint 4) means the landing page is incomplete until Sprint 13. Accepted trade: the page template is proven early.
