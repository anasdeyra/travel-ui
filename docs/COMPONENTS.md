# Component inventory

Check this list before creating a component. Extend or compose an existing one instead of duplicating it.

| Component | Level | Status | Hypothesis | Doc |
|-----------|-------|--------|------------|-----|
| _none yet_ | | | | |

Status values: `Planned`, `In progress`, `Accepted`, `Rejected`.

## Planned (build order)

v1 targets 20 components. See [SRD §3](./SRD.md#3-v1-component-set) for the problem each one removes.

1. Atoms: `Price`, `DateTime`, `Duration`, `LocationCode`, `CarrierLogo`, `Rating`, `AvailabilityBadge`, `BaggageAllowance`, `StopsIndicator`
2. Molecules: `Segment`, `LegSummary`, `ConnectionInfo`, `PriceBreakdown`, `OfferCard`, `TravelerRow`, `RoomOption`
3. Organisms: `ResultsList`, `SearchForm`, `Itinerary`, `OfferComparison`
4. Deferred to v1.1: `SeatMap`
