# Component inventory

Check this list before creating a component. Extend or compose an existing one instead of duplicating it.

| Component | Level | Status | Hypothesis | Doc |
|-----------|-------|--------|------------|-----|
| Price | Atom | In progress | Renders any Normalized `Money` (any ISO 4217 currency and precision), a previous price, an expired state and a missing price, in every reference locale and direction. Hypothesis accepted; pending Chromatic baseline approval. Native review of fr/de/ar/ja is recorded as a limit. | [Price.mdx](../src/atoms/Price/Price.mdx) |
| DateTime | Atom | In progress | Shows any Place-local time as on the clock at the place, in any locale and viewer time zone, and marks a Day offset with an accessible name. Core also gained `formatDayOffset`. Hypothesis accepted; pending Chromatic baseline approval. Native review of fr/de/ar/ja is recorded as a limit. | [DateTime.mdx](../src/atoms/DateTime/DateTime.mdx) |
| Duration | Atom | In progress | Renders any ISO 8601 flight duration (including 24 h or more) in one compact format per locale with a full spoken name. Hypothesis accepted; pending Chromatic baseline approval. | [Duration.mdx](../src/atoms/Duration/Duration.mdx) |
| LocationCode | Atom | In progress | Renders any Normalized `Location` as its IATA code with a spoken name from the data (airport name, else city, else the code spelled out), in every reference locale and direction. Hypothesis accepted; pending Chromatic baseline approval. | [LocationCode.mdx](../src/atoms/LocationCode/LocationCode.mdx) |
| StopsIndicator | Atom | In progress | Derives the stop count, the via airports and overnight connections from any Normalized `Leg`, with correct plurals in every reference locale. Hypothesis accepted; pending Chromatic baseline approval. Native review of fr/de/ar/ja is recorded as a limit. | [StopsIndicator.mdx](../src/atoms/StopsIndicator/StopsIndicator.mdx) |
| Rating | Atom | In progress | Renders any star category or review score (any scale, half stars, with or without a review count) with one accessible value, in every reference locale and direction. Hypothesis accepted; pending Chromatic baseline approval. Native review of fr/de/ar/ja is recorded as a limit. | [Rating.mdx](../src/atoms/Rating/Rating.mdx) |
| CarrierLogo | Atom | In progress | Shows an airline's mark with one accessible name, in both colour schemes, with a text fallback for unknown carriers and the operating carrier of a Codeshare. Marks are airline trademarks, not covered by the MIT licence (ADR 0005). Hypothesis accepted; pending Chromatic baseline approval. Native review of fr/de/ar/ja is recorded as a limit. | [CarrierLogo.mdx](../src/atoms/CarrierLogo/CarrierLogo.mdx) |
| AvailabilityBadge | Atom | In progress | Renders every Normalized `Availability` (available, limited with a count, on request, sold out) as a text label that never relies on colour alone, with correct plurals in every reference locale. Hypothesis accepted; pending Chromatic baseline approval. Native review of fr/de/ar/ja is recorded as a limit. | [AvailabilityBadge.mdx](../src/atoms/AvailabilityBadge/AvailabilityBadge.mdx) |
| BaggageAllowance | Atom | In progress | Renders any Normalized `BaggageAllowance` (pieces, an optional maximum weight in kg or lb, none included, not specified) as localized text with correct plurals in every reference locale. Weight-only allowances are a documented limit. Hypothesis accepted; pending Chromatic baseline approval. Native review of fr/de/ar/ja is recorded as a limit. | [BaggageAllowance.mdx](../src/atoms/BaggageAllowance/BaggageAllowance.mdx) |
| Segment | Molecule | In progress | Renders any Normalized `Segment` as one flight row (carrier, flight number, both ends with Place-local times, a spoken Day offset, the duration) with the operating carrier on a Codeshare and one flat set of messages for every composed atom. Hypothesis accepted; pending Chromatic baseline approval. Known limits: no connection information; "Operated by" is read before the flight number; native review of fr/de/ar/ja is recorded as a limit. | [Segment.mdx](../src/molecules/Segment/Segment.mdx) |
| ConnectionInfo | Molecule | In progress | Derives the connection time, the connection airport and every warning (self-transfer, airport change, terminal change, overnight, short connection) from two Segments and the provider's facts, with no provider branch and no built-in threshold. Hypothesis accepted; pending Chromatic baseline approval. Known limits: no technical stops, no bag-recheck data; native review of fr/de/ar/ja is recorded as a limit. | [ConnectionInfo.mdx](../src/molecules/ConnectionInfo/ConnectionInfo.mdx) |
| LegSummary | Molecule | In progress | Renders a whole Normalized `Leg` (nonstop, multi-segment, open-jaw trips, Codeshare, overnight and self-transfer connections) as one native disclosure row that opens into its Segments and connections, with keyboard support and spring state feedback. Hypothesis accepted; pending Chromatic baseline approval. Known limits: the row has a long screen-reader name, no controlled open state, 4862 of the 5000 B budget used; native review of fr/de/ar/ja is recorded as a limit. | [LegSummary.mdx](../src/molecules/LegSummary/LegSummary.mdx) |
| PriceBreakdown | Molecule | In progress | Shows how the provider built an Offer's price, per Traveler type and per line (base fare, taxes, fees, discount), as one disclosure, without computing anything. Hypothesis accepted; pending Chromatic baseline approval. Known limits: the breakdown is shown as sent, never checked; four line kinds; provider labels are not translated; no controlled open state; native review of fr/de/ar/ja is recorded as a limit. | [PriceBreakdown.mdx](../src/molecules/PriceBreakdown/PriceBreakdown.mdx) |
| OfferCard | Molecule | In progress | Renders a Normalized `FlightOffer` as one card (Legs, bags, per-Offer total, Select) with a designed, animated and announced state when it is repriced up or down, expired or sold out, through one polite live region (FR-A3). Hypothesis accepted; pending Chromatic baseline approval. Known limits: no countdown, `now` comes from the consumer; `previousPrice` means repricing only; scoped baggage and fare rules are not shown; native review of fr/de/ar/ja is recorded as a limit. | [OfferCard.mdx](../src/molecules/OfferCard/OfferCard.mdx) |
| TravelerRow | Molecule | In progress | Shows one Normalized `Traveler` (full name in the order of the locale, type and age) with mixed types, long names and missing optional data. Hypothesis accepted; pending Chromatic baseline approval. Known limits: no middle names, titles or suffixes; no date of birth; names are shown as sent; native review of fr/de/ar/ja is recorded as a limit. | [TravelerRow.mdx](../src/molecules/TravelerRow/TravelerRow.mdx) |
| RoomOption | Molecule | In progress | Shows one hotel room with one rate plan (board, cancellation policy, price, availability) and lets the traveler select it, with the same designed, announced states as OfferCard. Hypothesis accepted; pending Chromatic baseline approval. Known limits: one rate plan per row; no refund schedule with penalties; no promotional was-price; native review of fr/de/ar/ja is recorded as a limit. | [RoomOption.mdx](../src/molecules/RoomOption/RoomOption.mdx) |

Status values: `Planned`, `In progress`, `Accepted`, `Rejected`. A component flips to `Accepted` when its checkpoint is green and its Chromatic baselines are approved; native review of translations does not block it (see [SPRINTS.md](./SPRINTS.md#sprint-3-atom-checkpoint)). The stories meta carries a matching `status:*` tag that drives the sidebar badge; the consistency test checks the row, the MDX status line and the tag together.

## Planned (build order)

v1 targets 25 components. See [SRD §3](./SRD.md#3-v1-component-set) for the problem each one removes.

1. Atoms: `Price`, `DateTime`, `Duration`, `LocationCode`, `CarrierLogo`, `Rating`, `AvailabilityBadge`, `BaggageAllowance`, `StopsIndicator`
2. Molecules: `Segment`, `LegSummary`, `ConnectionInfo`, `PriceBreakdown`, `OfferCard`, `TravelerRow`, `RoomOption`, `RatingSummary`
3. Organisms: `Autosuggest`, `DateRangePicker`, `PassengerStepper`, `FilterChips`, `ResultsList`, `SearchForm`, `Itinerary`, `OfferComparison`
4. Deferred to v1.1: `SeatMap`

## Candidates from market research

Components that comparable kits and travel UX research list, mapped to this inventory. The v1 set is the 25 components above ([ADR 0009](./adr/0009-search-and-filter-organisms.md)). Generic primitives stay out of scope unless a travel-specific problem justifies them (PRD §3).

| Candidate | What it covers | Mapping |
|-----------|----------------|---------|
| Search form (trip-type toggle, origin/destination, swap button) | Flights search home with a Round trip / One way / Multi-city toggle. | v1: `SearchForm` (#23), Sprint 10. |
| Autosuggest (airport, city, property) | Typeahead for places. | v1: `Autosuggest` (#18), Sprint 7. |
| Date picker and range calendar | Single date, range and scrollable calendar. | v1: `DateRangePicker` (#19), Sprint 7. A single-date picker and a scrollable calendar are not in v1. |
| Passenger / guest / room stepper | Traveler counts and room selection. | v1: `PassengerStepper` (#20), Sprint 7. |
| Price and price range slider | Price display and a range filter. | Price display: done (`Price`). A range slider is not in v1; `FilterChips` offers price buckets. |
| Filter chips and filter panel | Popular, industry-specific filters. | v1: `FilterChips` (#21), Sprint 8. A filter panel and a bottom sheet are not in v1. |
| Flight result card (leg, times, duration, stops, fares) | One flight result with sort by Cheapest, Best, Fastest. | v1: `OfferCard` and `LegSummary` (done); sorting belongs to `ResultsList` (Sprint 9). |
| Hotel / property card | Image, location and amenities side by side. | Not in v1. `RoomOption` covers the room level only. |
| Tour / experience card and details block | Duration, price, meeting point and a map. | Not in v1. |
| Itinerary timeline | Trip timeline with terminals and a fare breakdown. | v1: `Itinerary` (#24, Sprint 11) with `LegSummary` and `ConnectionInfo`. |
| Fare breakdown / price summary | Fare lines, baggage rules, change and cancellation rules before checkout. | v1: `PriceBreakdown` (done). Fare rules display is a known limit of `OfferCard`. |
| Skeleton loader | Placeholder while data loads. | v1 as a state, not a component (FR-C7). Added to `OfferCard` and `RoomOption` in Sprint 8. |
| Bottom sheet | Mobile overlay for filters and steppers. | Not in v1 (generic primitive). |
| Seat map | Available, selected, taken and emergency-exit seats, sticky Confirm bar. | Deferred to v1.1 (SRD §3.3). Expensive to build. |
| Boarding pass / ticket | Ticket with a QR boarding pass. | Not in v1. |
| Map with markers | Property, route or meeting-point map. | Not in v1. |
| Rating and reviews summary | Star rating, rating bar, link to third-party reviews. | v1: `Rating` (done) and `RatingSummary` (#17), Sprint 8. |
