# Component inventory

Check this list before creating a component. Extend or compose an existing one instead of duplicating it.

| Component | Level | Status | Hypothesis | Doc |
|-----------|-------|--------|------------|-----|
| Price | Atom | In progress | Renders any Normalized `Money` (any ISO 4217 currency and precision), a previous price, an expired state and a missing price, in every reference locale and direction. Hypothesis accepted; pending Chromatic baseline approval and native review of fr/de/ar/ja. | [Price.mdx](../src/atoms/Price/Price.mdx) |
| DateTime | Atom | In progress | Shows any Place-local time as on the clock at the place, in any locale and viewer time zone, and marks a Day offset with an accessible name. Core also gained `formatDayOffset`. Hypothesis accepted; pending Chromatic baseline approval and native review of fr/de/ar/ja. | [DateTime.mdx](../src/atoms/DateTime/DateTime.mdx) |
| Duration | Atom | In progress | Renders any ISO 8601 flight duration (including 24 h or more) in one compact format per locale with a full spoken name. Hypothesis accepted; pending Chromatic baseline approval. | [Duration.mdx](../src/atoms/Duration/Duration.mdx) |

Status values: `Planned`, `In progress`, `Accepted`, `Rejected`.

## Planned (build order)

v1 targets 20 components. See [SRD §3](./SRD.md#3-v1-component-set) for the problem each one removes.

1. Atoms: `Price`, `DateTime`, `Duration`, `LocationCode`, `CarrierLogo`, `Rating`, `AvailabilityBadge`, `BaggageAllowance`, `StopsIndicator`
2. Molecules: `Segment`, `LegSummary`, `ConnectionInfo`, `PriceBreakdown`, `OfferCard`, `TravelerRow`, `RoomOption`
3. Organisms: `ResultsList`, `SearchForm`, `Itinerary`, `OfferComparison`
4. Deferred to v1.1: `SeatMap`
