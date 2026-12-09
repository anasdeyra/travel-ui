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

Status values: `Planned`, `In progress`, `Accepted`, `Rejected`. A component flips to `Accepted` when its checkpoint is green and its Chromatic baselines are approved; native review of translations does not block it (see [SPRINTS.md](./SPRINTS.md#sprint-3-atom-checkpoint)). The stories meta carries a matching `status:*` tag that drives the sidebar badge; the consistency test checks the row, the MDX status line and the tag together.

## Planned (build order)

v1 targets 20 components. See [SRD §3](./SRD.md#3-v1-component-set) for the problem each one removes.

1. Atoms: `Price`, `DateTime`, `Duration`, `LocationCode`, `CarrierLogo`, `Rating`, `AvailabilityBadge`, `BaggageAllowance`, `StopsIndicator`
2. Molecules: `Segment`, `LegSummary`, `ConnectionInfo`, `PriceBreakdown`, `OfferCard`, `TravelerRow`, `RoomOption`
3. Organisms: `ResultsList`, `SearchForm`, `Itinerary`, `OfferComparison`
4. Deferred to v1.1: `SeatMap`
