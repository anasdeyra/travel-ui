# 7. Itinerary molecules: Connection data, elapsed time through Intl offsets, and a native disclosure

- **Status:** Accepted (2026-12-09); molecule size budget (§9) and the open-jaw helper (§5) amended by [ADR 0008](./0008-commerce-molecules.md)

## Context

Sprint 5 builds the first molecules: `Segment`, `ConnectionInfo` and `LegSummary` ([SRD](../SRD.md) §3.2). They show what happens between two Segments, and the Normalized data model could not say most of it:

- **Connection time** is not stored. Computing it needs the instants of two Place-local times. A same-zone wall-clock subtraction is wrong on a DST night, and an overnight Connection is the case most likely to cross the hour the clocks change: arriving in Paris on 24 Oct 2026 at 23:40 and leaving at 08:15 is 9 h 35 min, not 8 h 35 min. ADR 0002 rules out a date library, and `DateTime` deliberately does no zone arithmetic.
- **Self-transfer** (separately ticketed Segments: virtual interlining, split tickets) is real provider data that two Segments cannot show. **Minimum connection time** (MCT) is per airport and per carrier pair, so it is never a constant.
- **Airport change, terminal change and overnight** can be derived from the Segments (`location.iataCode`, `terminal`, the Day offset).
- **Open-jaw** is a property of an Offer's Legs, not of one Leg.
- The operating carrier's own flight number on a Codeshare is sent by providers (Duffel, NDC) and shown on departure boards, and the model had no field for it.
- PRD §6.7 asks for pure render functions with no hooks where possible (RSC), and FR-M2/M3 ask for spring feedback and an animated expand and collapse on interactive parts.
- A molecule renders atoms that each take their own `messages`. A French `Segment` must pass French `DateTime` messages down, or the spoken Day offset stays English.
- SRD NFR-1 had no molecule budget. Measured on the Sprint 4 `dist`, the atoms `LegSummary` composes already weigh 2.8 kB, so an atom's 2 kB budget cannot apply.

## Decision

1. **Connection facts in the model, additive only.** `Connection { selfTransfer?, minimumConnectionTime? }` and `Leg.connections?: readonly Connection[]`, index-aligned: entry `i` is the Connection between `segments[i]` and `segments[i + 1]`, and a missing entry means no facts. `Segment.operatingFlightNumber?` is added for Codeshares. All fields are optional, so the model's rule (optional fields only) holds and no consumer mapping breaks.
2. **Connection time through `Intl` zone offsets (amends ADR 0002).** `elapsedMinutes(from, to)` in `@travel-ui/core` reads each place's UTC offset with `Intl.DateTimeFormat(…, { timeZone, timeZoneName: 'longOffset' })` and resolves both Place-local times to instants. In a repeated or skipped wall-clock hour, the offset in effect before the change wins (Temporal's `compatible`). It returns `undefined` for invalid input, an unknown zone or an end before its start. It computes durations only: no component ever displays a converted time, so ADR 0002's display rule stands. Components fall back to it when the provider sends no `duration`.
3. **Derived facts in one core function.** `describeConnection(arriving, departing, connection?)` returns the Connection time, airport change, terminal change, overnight (the same Day-offset rule as `StopsIndicator`), self-transfer and short. `ConnectionInfo` and `LegSummary` share it, so they cannot disagree. It is React-free and unit-tested in node.
4. **A short connection is data, never a threshold.** A Connection is short only when its Connection time is below the MCT the provider sent. Without an MCT nothing is short. There is no built-in threshold and no policy prop: MCT varies by airport and carrier pair, and consumers own the source if they want a rule of their own. Self-transfer is always shown and never called "risky".
5. **Open-jaw stays at the Offer level.** No model field. OfferCard and Itinerary derive it from the Offer's Legs. Sprint 5 proves it with the `offers.openJaw` fixture rendered as two `LegSummary` instances.
6. **Only the `LegSummary` flight-details disclosure is interactive.** It is a native `<details>`/`<summary>`: no hooks, no `"use client"`, native keyboard behaviour and a native expanded state. The panel animates `opacity` and `translate` through `::details-content` (never `block-size`, NFR-M1); without `::details-content` it opens instantly. `Segment` and `ConnectionInfo` are static. FR-M2 and the SRD composes table are amended to match.
7. **State-layer tokens.** `--tui-color-state-hover`, `--tui-color-state-pressed` (translucent text colour, `light-dark()`) and `--tui-scale-pressed` give FR-M2 its hover and pressed feedback. Text and muted text keep 4.5:1 on both layers (`contrast.test.ts`). OfferCard reuses them in Sprint 6.
8. **Composed messages are flat intersections.** A molecule's message type is the intersection of the composed components' types plus its own keys (`SegmentMessages = DateTimeMessages & CarrierLogoMessages & { … }`). The molecule passes `locale` and `messages` down unchanged, and a shared key keeps one meaning everywhere. Its reference messages spread the composed sets. This works with `mergeMessages`, the consistency key check and the Storybook `parameters.messages` decorator unchanged.
9. **Molecule size budget.** One molecule alone, with the components it composes and core bundled, is under 5 kB (SRD NFR-1).
10. **The Install section names every composed component.** No new page section: the Install prose names each component the molecule imports, directly or transitively, and repeats the carrier logo notice when `CarrierLogo` comes along. `src/consistency.test.ts` reads the same relative-import graph that decides registry dependencies (ADR 0004).

## Alternatives

- **A provider-supplied `Connection.duration` only, hidden when absent:** pushes the DST bug to every consumer's mapping.
- **Same-zone wall-clock subtraction:** wrong on DST nights, which overnight Connections hit.
- **Temporal polyfill:** correct, but about 50 kB gzipped (ADR 0002).
- **Connections keyed by Segment ids** (`{ arrivingSegmentId, … }`): robust to reordering, but more mapping work for a list that is already ordered.
- **`selfTransfer` on `Segment`** ("separately ticketed from the previous Segment"): puts a Connection fact on a flight.
- **A `shortThreshold` prop or a fixed default** (for example 60 min): a policy the data does not support.
- **An `isOpenJaw(offer)` helper now:** no Sprint 5 consumer.
- **No interactivity in Sprint 5:** drops the FR-M2/M3 exit criterion. A disclosure in `Segment` too: more surface for no clear need.
- **State layers derived in component CSS with `color-mix()`:** hard-coded percentages in every component (against NFR-V1).
- **A `## Composes` page section:** changes the page template and all nine atom pages for information the Install section already carries.

## Consequences

- Components can show Connection time correctly across zones, the date line and DST, with no dependency. `timeZoneName: 'longOffset'` is supported by the last two versions of every NFR-4 browser and by Node 22.
- Fixture durations are checked against their clocks (`src/fixtures.test.ts`). Three Sprint 1 fixtures were wrong and were fixed: `dxbNrt` 7 h 45 min, `codeshare` and `legs.nonstop` 11 h 50 min, `legs.oneStop` 16 h 45 min.
- Consumers map provider Connection facts into `Leg.connections`. Without them, self-transfer and short connections are not shown, and nothing is invented.
- OfferCard (Sprint 6) must not wrap `LegSummary` in one clickable element: the disclosure would become nested interactive content.
- The consistency test, `llms.txt` and the checkpoint cover every level (atoms, molecules, organisms), discovered from the filesystem.
