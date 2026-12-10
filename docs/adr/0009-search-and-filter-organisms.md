# 9. Search and filter organisms, rating summary, and loading as a state

- **Status:** Accepted (2026-12-10)

## Context

Market research (Backpack, Sleek, Baymard, a Flutter travel-app case study) lists components the first 20 did not cover: autosuggest, a date range picker, a passenger stepper, filter chips, a rating summary, a skeleton loader and a bottom sheet. `SearchForm` was planned as one large organism that would have to contain a combobox, a range calendar and a stepper.

## Decision

1. **v1 grows from 20 to 25 components.** Added: `Autosuggest`, `DateRangePicker`, `PassengerStepper`, `FilterChips` (organisms) and `RatingSummary` (molecule, composes `Rating`).
2. **`SearchForm` composes the three field organisms.** They are built first (Sprint 7) and are separately installable (FR-C4), so a consumer can use `Autosuggest` without the form.
3. **Already covered, no new component:** result card is `OfferCard`, price summary is `PriceBreakdown`, timeline is `Itinerary`.
4. **Skeleton loading is a state, not a component** (FR-C7). A shared skeleton primitive is a generic UI primitive (PRD §3). Each component that waits on data renders its own same-layout placeholder with `aria-busy`.
5. **Bottom sheet is out of v1.** It is a generic overlay primitive. `FilterChips` and `PassengerStepper` render inline; a consumer may place them in their own sheet.
6. **Sprint order:** the field organisms (Sprint 7) and the filter, rating and loading work (Sprint 8) come before `ResultsList` and `SearchForm`. The registry CLI stays the last build sprint (Sprint 12), then release hardening (Sprint 13).

## Consequences

- More surface to build and keep within budgets: the 30 kB full-library budget (PRD §5) must be re-measured after Sprint 8 and may need a decision.
- The three field organisms carry the largest keyboard and RTL risk; the risk list in SPRINTS.md covers Sprints 7 to 11.
- Retrofitting a loading state touches `OfferCard` and `RoomOption`, which are already `In progress`; their baselines must be re-approved.
- Alternatives weighed: keep `SearchForm` monolithic (smaller plan, no reuse, one huge keyboard model); ship a generic `Skeleton` and `BottomSheet` (breaks the non-goal, adds components every consumer already owns).
