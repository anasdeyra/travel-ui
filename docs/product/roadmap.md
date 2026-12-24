# Roadmap

v1 is flights only: 14 components ([catalogue](../requirements/catalogue.md)), built simplest first. Out of v1: hotels, maps, payment forms, loyalty, car, rail.

## Build order

| Tier | Components |
|------|------------|
| 1. Display only | PriceBreakdown (C1), OfferStateBanner (C2), ItineraryTimeline (C4), then FlightOfferCard (C3), which uses it |
| 2. Grids and drawers | FareBrandCompare (C5), BookingConfirmation (C6), FareRulesDrawer (C7) |
| 3. Interactive | FilterSortPanel (C8), PriceCalendar (C9), TravelerForm (C10) |
| 4. Composites | FlightSearchBar (C11), CheckoutShell (C12), ManageTrip (C13), SeatMap (C14) |

## Sprints 1 to 3

| Sprint | Scope | Done when |
|--------|-------|-----------|
| 1. Display | C1 to C4, with size budgets. | A results list renders from fixtures with no extra code. |
| 2. Selection and rules | [ADR 0011](../adr/0011-penalty-rule.md) in week 1, then C5 to C8. C8 last: most risk. | Offer, fare comparison and rules work end to end. |
| 3. Input and hardening | C9, C10. Then a whole-library size budget, one RTL pass, one compact pass, CI green on all ten. | All ten have a conclusion. Tier 4 re-estimated from real build times. |

Tier 4 is planned after Sprint 3.

## Sprint risks

- **ADR 0011 slips:** C7 moves to Sprint 3; hardening shrinks.
- **C8 misses 100 ms at 200 offers:** list virtualisation becomes a new decision and eats into Sprint 3.
- **C9 accessibility:** date grids are easy to get wrong. Reserve screen-reader time (FR-A4).
