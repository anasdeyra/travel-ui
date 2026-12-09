# travel-ui

Lightweight, customizable React components built for travel applications.

Travel-specific UI for prices, dates, flight segments and itineraries — designed to work with your data and existing design system.

**Storybook:** [anasdeyra.github.io/travel-ui](https://anasdeyra.github.io/travel-ui/)

## Get started

Install a component directly into your project:

```bash
npx @travel-ui/cli add Price
```

The package name is a working name, TBD before Sprint 7; see [ADR 0004](./docs/adr/0004-package-and-registry-layout.md). Not published yet.

Import and use it like any other local React component:

```tsx
import { Price } from "@/components/travel-ui/atoms/Price/Price";

<Price value={{ amount: "1234.50", currency: "EUR" }} locale="en-GB" />
```

Components are installed directly into your codebase. Customize their source, styles and behavior freely. You own the implementation.

## Components

| Category | Components |
|---|---|
| Atoms | `Price`, `DateTime`, `Duration`, `LocationCode`, `CarrierLogo`, `Rating`, `AvailabilityBadge`, `BaggageAllowance`, `StopsIndicator` |
| Molecules | `Segment`, `LegSummary`, `ConnectionInfo`, `PriceBreakdown`, `OfferCard`, `TravelerRow`, `RoomOption` |
| Organisms | `ResultsList`, `SearchForm`, `Itinerary`, `OfferComparison` |

See the [component inventory](./docs/COMPONENTS.md) for status and the [SRD](./docs/SRD.md) for v1 requirements. `SeatMap` follows in v1.1.

## Repository layout

The repository uses npm workspaces. `packages/core` holds the shared Normalized data model types and helpers (`@travel-ui/core`), and `packages/cli` holds the registry CLI (`@travel-ui/cli`, a stub until Sprint 7). The repository root is the Storybook lab and the component source. See [ADR 0004](./docs/adr/0004-package-and-registry-layout.md) and the [CLI spec](./docs/CLI.md).

## Licence

The code is MIT licensed. The airline marks in `assets/carriers/` are trademarks of their owners and are not covered by the MIT licence; see [ADR 0005](./docs/adr/0005-carrier-logos-from-soaring-symbols.md) and the [disclaimer](./assets/carriers/DISCLAIMER.md) before use.
