# travel-ui

Lightweight, customizable React components built for travel applications.

Travel-specific UI for prices, dates, flight segments and itineraries — designed to work with your data and existing design system.

## Get started

Install a component directly into your project:

```bash
npx travel-ui add price
```

Import and use it like any other local React component:

```tsx
import { Price } from "@/components/travel-ui/price";

<Price amount="1234.50" currency="EUR" locale="en-GB" />
```

Components are installed directly into your codebase. Customize their source, styles and behavior freely. You own the implementation.

## Components

| Category | Components |
|---|---|
| Atoms | `Price`, `DateTime`, `Duration`, `LocationCode`, `CarrierLogo`, `Rating`, `AvailabilityBadge`, `BaggageAllowance`, `StopsIndicator` |
| Molecules | `Segment`, `LegSummary`, `ConnectionInfo`, `PriceBreakdown`, `OfferCard`, `TravelerRow`, `RoomOption` |
| Organisms | `ResultsList`, `SearchForm`, `Itinerary`, `OfferComparison` |

See the [component inventory](./docs/COMPONENTS.md) for status and the [SRD](./docs/SRD.md) for v1 requirements. `SeatMap` follows in v1.1.