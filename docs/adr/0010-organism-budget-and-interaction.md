# 10. Organism budget and interaction decisions

- **Status:** Accepted (2026-12-10)

## Context

`src/consistency.test.ts` had no organism budget, so every organism would fail the checkpoint. Sprints 7 to 11 (ADR 0009) also need a few shared decisions so parallel branches do not diverge.

## Decision

A. **One organism size budget: 12 kB** (one organism alone, with the components it composes and `@travel-ui/core` bundled). The library budget stays 30 kB. `ResultsList` composes `OfferCard` (7.0 kB) plus `FilterChips`; `SearchForm` composes three organisms; estimates are 8 to 11 kB each.
B. **No overlay primitive.** `DateRangePicker` and `PassengerStepper` render inline. `SearchForm` places them in native `<details>` disclosures. `Autosuggest` owns its listbox popup, which is part of the combobox pattern (ADR 0009 §5).
C. **`ResultsList` sorts, the consumer filters.** Sort is recommended (order received), price or duration. `FilterChips` selections go out and filtered `offers` come back, because facet counts and amenity data are server data.
D. **`SearchForm` v1 is flights only** (round trip, one way, multi-city; an Open-jaw is a two-leg multi-city). Stays use the field organisms directly.
E. **`RatingSummary` bars are per-category scores** (`label`, `value`, `max`), not a star distribution. The distribution is a recorded limit.
F. **Loading is a `loading` prop** with a same-layout placeholder that has no live region and the shared `loading` message. `OfferCard` and `RoomOption` take `offer` only while not loading (props union). A region mounting with content in 200 cards would announce 200 prices; `ResultsList` owns the count announcement.
G. **Shared keys `loading` and `results` have fixed strings** in every component that uses them (a message key keeps one meaning).

## Consequences

- Every organism is measured against 12 kB; going over stops the sprint instead of raising the limit.
- `OfferCard` and `RoomOption` gain a loading state in Sprint 8 and need their Chromatic baselines re-approved.
